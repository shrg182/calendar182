from datetime import datetime, timezone
import concurrent.futures
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from server import Store
from portable_exports import PortableExports, boundary, capture, validate_archive
from shensha_settings import validate_settings


def moment(value):
    return datetime.fromisoformat(value).replace(tzinfo=timezone.utc)


class PortableTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.base = Path(self.temp.name)
        self.source = self.base / 'sync.sqlite3'
        self.store = Store(self.source)
        self.root = self.base / 'cloud'
        self.root.mkdir()
        self.runner = PortableExports(self.source, self.root, ['a', 'b'])
        self.now = moment('2026-12-02T12:00:00')
        for oid, text in [('old', 'before'), ('new', 'after')]:
            self.store.write('a', {'id': 'operation-' + oid + '0' * 20, 'date': '2026-11-01', 'text': text, 'deleted': False})
        self.store.write('b', {'id': 'operation-private' + '0' * 20, 'date': '2026-11-01', 'text': 'PRIVATE B', 'deleted': False})

    def tearDown(self):
        self.temp.cleanup()

    def files(self):
        return list(self.root.rglob('*.json'))

    def test_boundaries_leap_dst_and_time_zone(self):
        cases = [
            ('2028-02-29T12:00:00', 'monthly', 'America/Detroit', '2028-03-01T00:00:00-05:00'),
            ('2026-03-31T12:00:00', 'quarterly', 'America/Detroit', '2026-04-01T00:00:00-04:00'),
            ('2026-12-31T12:00:00', 'yearly', 'Asia/Shanghai', '2027-01-01T00:00:00+08:00'),
        ]
        for now, frequency, zone, expected in cases:
            self.assertEqual(boundary(moment(now), frequency, zone)[1].isoformat(), expected)
        for frequency, zone in [('bad', 'UTC'), ('monthly', 'Not/AZone')]:
            with self.assertRaises(ValueError):
                self.runner.configure('a', True, frequency, zone, self.now)

    def test_capture_is_cumulative_scoped_and_has_no_sessions(self):
        archive = capture(self.source, 'a', self.now)
        self.assertEqual(archive['notesBackup']['notes'][0]['text'], 'after')
        self.assertEqual(archive['notesBackup']['history'][0]['text'], 'before')
        self.assertNotIn('PRIVATE B', json.dumps(archive))
        self.assertNotIn('sessions', archive)
        self.assertEqual(archive['notesBackup']['outbox'], [])
        self.store.write('a', {'id': 'operation-delete' + '0' * 20, 'date': '2026-11-01', 'text': '', 'deleted': True})
        archive = capture(self.source, 'a', self.now)
        self.assertTrue(archive['notesBackup']['notes'][0]['deleted'])
        self.assertEqual(len(archive['notesBackup']['history']), 2)
        self.assertEqual(validate_archive(archive), archive)

    def test_restart_catchup_and_two_workers_do_not_duplicate(self):
        status = self.runner.configure('a', True, 'monthly', 'America/Detroit', self.now)
        self.assertEqual(status['dueAt'], '2027-01-01T00:00:00-05:00')
        self.runner.run_once(self.now)
        self.assertEqual(self.files(), [])
        other = PortableExports(self.source, self.root, ['a', 'b'])
        later = moment('2027-04-15T12:00:00')
        with concurrent.futures.ThreadPoolExecutor() as pool:
            list(pool.map(lambda runner: runner.run_once(later), [self.runner, other]))
        self.assertEqual(len(self.files()), 1)
        self.assertEqual(self.runner.status('a')['dueAt'], '2027-05-01T00:00:00-04:00')
        self.assertEqual(json.loads(self.files()[0].read_text())['exportedAt'], later.isoformat())

    def test_missing_destination_failure_retry_and_keep_all(self):
        self.runner.configure('a', True, 'monthly', 'UTC', self.now)
        self.runner.export_now('a', self.now)
        first = self.files()[0].read_bytes()
        self.root.rename(self.base / 'disconnected')
        later = moment('2027-01-02T12:00:00')
        self.runner.run_once(later)
        self.assertTrue(self.runner.status('a')['error'])
        self.assertFalse(self.root.exists())
        (self.base / 'disconnected').rename(self.root)
        self.runner.run_once(later)
        self.assertFalse(self.runner.status('a')['error'])
        self.assertEqual(len(self.files()), 2)
        self.assertIn(first, [f.read_bytes() for f in self.files()])

    def test_crash_after_archive_publish_reuses_verified_file(self):
        self.runner.configure('a', True, 'monthly', 'UTC', self.now)
        later = moment('2027-01-02T12:00:00')
        with patch.object(self.runner, 'write_state', side_effect=OSError('injected crash')):
            with self.assertRaises(OSError):
                self.runner.run_once(later)
        data = self.files()[0].read_bytes()
        self.runner.run_once(moment('2027-01-03T12:00:00'))
        self.assertEqual(len(self.files()), 1)
        self.assertEqual(self.files()[0].read_bytes(), data)
        self.assertEqual(self.runner.status('a')['lastSuccessAt'], later.isoformat())

    def test_disable_timezone_change_manual_and_separate_frequencies(self):
        self.runner.configure('a', True, 'monthly', 'UTC', self.now)
        self.runner.configure('a', False, 'monthly', 'UTC', self.now)
        self.runner.run_once(moment('2027-01-02T12:00:00'))
        self.assertEqual(self.files(), [])
        self.runner.export_now('a', self.now)
        for frequency in ('quarterly', 'yearly'):
            self.runner.configure('a', True, frequency, 'Asia/Shanghai', self.now)
            self.runner.export_now('a', self.now)
        self.assertEqual({p.parent.name for p in self.files()}, {'monthly', 'quarterly', 'yearly'})
        with self.assertRaises(ValueError):
            self.runner.status('unknown')

    def test_symlinks_and_failed_publication_preserve_last_good_file(self):
        self.runner.export_now('a', self.now)
        original = self.files()[0].read_bytes()
        with patch('portable_exports.durable_publish', side_effect=OSError('disk full')):
            # Failure-state persistence can also fail when the disk is unavailable.
            with self.assertRaises(OSError):
                self.runner.export_now('a', self.now)
        self.assertEqual(self.files()[0].read_bytes(), original)
        self.assertEqual(len(self.files()), 1)
        self.assertEqual(list(self.root.rglob('.portable-*')), [])
        symlink = self.base / 'linked'
        symlink.symlink_to(self.root, target_is_directory=True)
        runner = PortableExports(self.source, symlink, ['a'])
        self.assertTrue(runner.export_now('a', self.now)['error'])
