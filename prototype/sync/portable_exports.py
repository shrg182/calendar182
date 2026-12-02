"""Account-scoped cumulative JSON archives, independent of short-term SQLite backups."""
from contextlib import contextmanager
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
import fcntl
import hashlib
import json
import os
from pathlib import Path
import secrets
import sqlite3
import tempfile
import threading

from backups import durable_publish, readonly
from shensha_settings import validate_settings

PERIODS = {'monthly': 1, 'quarterly': 3, 'yearly': 12}


def boundary(now, frequency, zone):
    local = now.astimezone(ZoneInfo(zone))
    step = PERIODS[frequency]
    month = ((local.month - 1) // step) * step + 1
    start = datetime(local.year, month, 1, tzinfo=ZoneInfo(zone))
    following = month + step
    end = datetime(local.year + (following - 1) // 12, (following - 1) % 12 + 1, 1, tzinfo=ZoneInfo(zone))
    return start, end


def validate_archive(value):
    if value.get('format') != 'calendar182-portable' or value.get('version') != 1:
        raise ValueError('Unsupported portable archive')
    datetime.fromisoformat(value['exportedAt'])
    notes = value['notesBackup']
    if notes['app'] != 'calendar182' or notes['version'] != 1 or notes['outbox'] != []:
        raise ValueError('Invalid notes archive')
    if len(notes['notes']) > 100000 or len(notes['history']) > 100000:
        raise ValueError('Archive exceeds supported record count')
    seen = {}
    dates = set()
    for row in notes['notes'] + notes['history']:
        stamp = datetime.fromisoformat(row['date'])
        if stamp.strftime('%Y-%m-%d') != row['date'] or not '1901-01-01' <= row['date'] <= '2100-12-31':
            raise ValueError('Invalid date')
        if not isinstance(row['text'], str) or len(row['text'].encode('utf-16-le')) // 2 > 20000 or type(row['deleted']) is not bool:
            raise ValueError('Invalid note')
        if (row['deleted'] and row['text']) or (not row['deleted'] and not row['text'].strip()):
            raise ValueError('Invalid note text')
        if not isinstance(row['operationId'], str) or not 1 <= len(row['operationId']) <= 128:
            raise ValueError('Invalid operation')
        for field in ('createdAt', 'updatedAt'):
            datetime.fromisoformat(row[field])
        prior = seen.setdefault(row['operationId'], row)
        if prior != row:
            raise ValueError('Conflicting history')
    for row in notes['notes']:
        if row['date'] in dates:
            raise ValueError('Duplicate current date')
        dates.add(row['date'])
    settings = value['settingsBackup']
    if settings is not None:
        if settings['format'] != 'calendar182-shensha' or settings['version'] != 1:
            raise ValueError('Invalid settings archive')
        validate_settings(settings['settings'])
    for settings in value['settingsHistory']:
        validate_settings(settings)
    # Must fit the existing browser notes import limit.
    if len(json.dumps(value, ensure_ascii=False).encode()) > 25 * 1024 * 1024:
        raise ValueError('Archive exceeds supported import size')
    return value


def capture(source, account, now):
    stamp = now.isoformat()
    with readonly(source) as db:
        db.row_factory = sqlite3.Row
        db.execute('BEGIN')
        epoch = db.execute("SELECT value FROM meta WHERE key='epoch'").fetchone()[0]
        rows = db.execute('SELECT * FROM changes WHERE account=? ORDER BY revision', (account,)).fetchall()
        current = {r[0] for r in db.execute('SELECT revision FROM current WHERE account=?', (account,))}
        settings = [json.loads(r[0]) for r in db.execute('SELECT settings FROM shensha_changes WHERE account=? ORDER BY revision', (account,))]
    latest = {}
    for row in rows:
        latest[row['date']] = row['revision']
    if current != set(latest.values()):
        raise ValueError('Current notes do not match retained history')
    def note(row):
        # The sync protocol has no original timestamps. State that explicitly in provenance.
        return dict(date=row['date'], text=row['text'], deleted=bool(row['deleted']), operationId='portable-' + hashlib.sha256((epoch + account + stamp + row['id']).encode()).hexdigest(), sourceOperationId=row['id'], createdAt=stamp, updatedAt=stamp)
    notes = [note(row) for row in rows if row['revision'] in current]
    history = [note(row) for row in rows if row['revision'] not in current]
    value = {'format': 'calendar182-portable', 'version': 1, 'exportedAt': stamp,
             'account': account, 'scope': 'computer-accepted-data',
             'limitations': ['Excludes unsaved drafts and device-only or pending edits.',
                              'Note timestamps are capture timestamps; original timestamps are not retained by the sync service.',
                              'Archive operation IDs are scoped to this capture; source operation IDs are retained separately.',
                              'Local folder verification does not prove cloud upload.'],
             'notesBackup': {'app': 'calendar182', 'version': 1, 'exportedAt': stamp,
                             'notes': notes, 'history': history, 'outbox': [],
                             'provenance': {'version': 1, 'storage': 'computer', 'account': account, 'serviceEpoch': epoch, 'cursor': rows[-1]['revision'] if rows else 0}},
             'settingsBackup': {'format': 'calendar182-shensha', 'version': 1, 'exportedAt': stamp, 'settings': settings[-1]} if settings else None,
             'settingsHistory': settings[:-1]}
    return validate_archive(value)


class PortableExports:
    def __init__(self, source, root=None, accounts=()):
        self.source, self.root = Path(source), Path(root) if root else None
        self.accounts = set(accounts)
        self.state_dir = self.source.parent / 'portable-export-state'
        self.state_dir.mkdir(mode=0o700, exist_ok=True)
        self.stop = threading.Event()
        self.thread = threading.Thread(target=self.run, name='calendar-portable-exports', daemon=True)
        self.failed = False

    @contextmanager
    def locked(self):
        fd = os.open(self.state_dir / '.lock', os.O_CREAT | os.O_RDWR, 0o600)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)
            yield
        finally:
            os.close(fd)

    def key(self, account):
        if account not in self.accounts:
            raise ValueError('Unknown account')
        return hashlib.sha256(account.encode()).hexdigest()[:24]

    def load(self, account):
        path = self.state_dir / (self.key(account) + '.json')
        if not path.exists():
            return {'enabled': False, 'frequency': 'monthly', 'zone': 'America/Detroit', 'dueAt': None,
                    'lastSuccessAt': None, 'lastFile': None, 'error': False}
        return json.loads(path.read_text())

    def write_state(self, account, value):
        self.publish(self.state_dir / (self.key(account) + '.json'), value)

    @staticmethod
    def publish(path, value):
        fd, name = tempfile.mkstemp(prefix='.portable-', dir=path.parent)
        tmp = Path(name)
        try:
            with os.fdopen(fd, 'w') as stream:
                json.dump(value, stream, ensure_ascii=False)
                stream.flush()
                os.fsync(stream.fileno())
            if json.loads(tmp.read_text()) != value:
                raise ValueError('Archive verification failed')
            durable_publish(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)

    def status(self, account):
        with self.locked():
            return {**self.load(account), 'destinationConfigured': bool(self.root), 'retention': 'Keep all archives', 'workerFailed': self.failed}

    def configure(self, account, enabled, frequency, zone, now=None):
        if type(enabled) is not bool or frequency not in PERIODS or not isinstance(zone, str):
            raise ValueError('Invalid export schedule')
        try:
            ZoneInfo(zone)
        except (KeyError, ValueError):
            raise ValueError('Invalid export time zone') from None
        now = now or datetime.now(timezone.utc)
        with self.locked():
            old = self.load(account)
            if enabled and not self.root:
                raise ValueError('No destination selected')
            if old['enabled'] != enabled or old['frequency'] != frequency or old['zone'] != zone:
                old['dueAt'] = boundary(now, frequency, zone)[1].isoformat() if enabled else None
            old.update(enabled=enabled, frequency=frequency, zone=zone)
            self.write_state(account, old)
        return self.status(account)

    def export_locked(self, account, config, now, scheduled):
        if not self.root or not self.root.is_dir() or self.root.is_symlink():
            raise OSError('Selected destination unavailable')
        directory = self.root / 'Calendar182PortableExports'
        for component in (directory, directory / self.key(account), directory / self.key(account) / config['frequency']):
            if component.is_symlink():
                raise OSError('Symlink destination refused')
            component.mkdir(mode=0o700, exist_ok=True)
        directory = directory / self.key(account) / config['frequency']
        # One deterministic scheduled filename per due boundary survives a crash after publish.
        token = datetime.fromisoformat(config['dueAt']).astimezone(timezone.utc).strftime('%Y%m%dT%H%M%SZ') if scheduled else now.strftime('%Y%m%dT%H%M%S%fZ') + '-' + secrets.token_hex(4)
        name = ('scheduled-' if scheduled else 'manual-') + token + '.json'
        path = directory / name
        if path.is_symlink():
            raise OSError('Symlink archive refused')
        if path.exists():
            archive = validate_archive(json.loads(path.read_text()))
            if archive['account'] != account:
                raise ValueError('Archive account mismatch')
        else:
            archive = capture(self.source, account, now)
            archive['schedule'] = {'frequency': config['frequency'], 'zone': config['zone'], 'dueAt': config['dueAt'] if scheduled else None, 'catchUp': scheduled}
            self.publish(path, archive)
        config.update(lastSuccessAt=archive['exportedAt'], lastFile=str(path.relative_to(self.root)), error=False)
        if scheduled:
            config['dueAt'] = boundary(now, config['frequency'], config['zone'])[1].isoformat()
        self.write_state(account, config)

    def export_now(self, account, now=None):
        now = now or datetime.now(timezone.utc)
        with self.locked():
            config = self.load(account)
            try:
                self.export_locked(account, config, now, False)
            except (OSError, ValueError, sqlite3.Error):
                config['error'] = True
                self.write_state(account, config)
        return self.status(account)

    def run_once(self, now=None):
        now = now or datetime.now(timezone.utc)
        for account in sorted(self.accounts):
            with self.locked():
                config = self.load(account)
                if config['enabled'] and config['dueAt'] and now >= datetime.fromisoformat(config['dueAt']):
                    try:
                        self.export_locked(account, config, now, True)
                    except (OSError, ValueError, sqlite3.Error):
                        config['error'] = True
                        self.write_state(account, config)

    def run(self):
        while not self.stop.is_set():
            try:
                self.run_once()
                self.failed = False
            except (OSError, ValueError, sqlite3.Error):
                self.failed = True
            self.stop.wait(60)

    def start(self):
        self.thread.start()

    def close(self):
        self.stop.set()
        if self.thread.is_alive():
            self.thread.join(timeout=31)
