"""Teach immutable retries and rollback using invented records in RAM only."""
import sqlite3


def accept(db, operation_id, text):
    """Accept one edit, or return its original acknowledgement on an exact retry."""
    db.execute(
        'INSERT INTO operations(operation_id,text) VALUES (?,?) '
        'ON CONFLICT(operation_id) DO NOTHING',
        (operation_id, text),
    )
    return db.execute(
        'SELECT revision,text FROM operations WHERE operation_id=?',
        (operation_id,),
    ).fetchone()


def main():
    # This exact connection string keeps the demonstration out of disk databases.
    db = sqlite3.connect(':memory:', isolation_level=None)
    try:
        db.executescript('''
            CREATE TABLE operations (
                revision INTEGER PRIMARY KEY AUTOINCREMENT,
                operation_id TEXT NOT NULL UNIQUE,
                text TEXT NOT NULL
            );
            CREATE TRIGGER immutable_operation BEFORE INSERT ON operations
            WHEN EXISTS (
                SELECT 1 FROM operations
                WHERE operation_id=NEW.operation_id AND text<>NEW.text
            )
            BEGIN
                SELECT RAISE(ABORT, 'Operation ID reused with different text');
            END;
        ''')

        original = accept(db, 'practice-edit-001', 'First invented note')
        newer = accept(db, 'practice-edit-002', 'A newer invented note')
        assert newer[0] > original[0]
        print('1. Accepted two different edits.')

        retried = accept(db, 'practice-edit-001', 'First invented note')
        assert retried == original
        assert db.execute('SELECT COUNT(*) FROM operations').fetchone()[0] == 2
        assert db.execute(
            'SELECT text FROM operations ORDER BY revision DESC LIMIT 1'
        ).fetchone()[0] == newer[1]
        print('2. Retrying the first edit returned its original revision; '
              'the newer edit stayed latest.')

        db.execute('BEGIN')
        try:
            accept(db, 'practice-edit-003', 'This insert must roll back')
            # This deliberate identity violation aborts the attempted batch.
            accept(db, 'practice-edit-001', 'Changed text under an old identity')
        except sqlite3.IntegrityError:
            db.execute('ROLLBACK')
        else:
            db.execute('ROLLBACK')
            raise AssertionError('The identity rule did not reject the edit')

        assert db.execute('SELECT COUNT(*) FROM operations').fetchone()[0] == 2
        assert db.execute(
            'SELECT COUNT(*) FROM operations WHERE operation_id=?',
            ('practice-edit-003',),
        ).fetchone()[0] == 0
        print('3. A failed transaction rolled back its earlier insert; '
              'both existing edits survived.')
        print('All checks passed. No project database was opened or changed.')
    finally:
        db.close()


if __name__ == '__main__':
    main()
