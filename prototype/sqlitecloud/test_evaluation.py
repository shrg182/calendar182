from pathlib import Path
import sqlite3
import subprocess
import unittest
from unittest.mock import patch

import probe


class EvaluationTests(unittest.TestCase):
    def test_http_errors_are_reachable_but_transport_failures_are_not(self):
        for code in (200, 401, 403, 404, 500):
            with self.subTest(code=code), patch('probe.subprocess.run', return_value=
                    subprocess.CompletedProcess([], 0, f'{code} 0.125', '')):
                self.assertEqual(probe.sample('https://example.com')['http_status'], code)
        for code, reason in ((6, 'dns'), (28, 'timeout'), (60, 'certificate_validation')):
            with self.subTest(code=code), patch('probe.subprocess.run', return_value=
                    subprocess.CompletedProcess([], code, '000 0.125', '')):
                result = probe.sample('https://example.com')
                self.assertEqual(result['reason'], reason)
                self.assertNotIn('http_status', result)

    def test_credentials_and_queries_rejected_before_network_access(self):
        for url in ('https://user:secret@example.com', 'https://example.com?token=secret',
                    'http://example.com', 'https://example.com/#secret'):
            result = subprocess.run(['python3', str(Path(probe.__file__)), url,
                                     '--network', 'test'], capture_output=True, text=True)
            self.assertEqual(result.returncode, 2)
            self.assertNotIn('secret', result.stderr)

    def test_probe_does_not_follow_redirects_or_use_credentials(self):
        with patch('probe.subprocess.run', return_value=
                   subprocess.CompletedProcess([], 0, '302 0.125', '')) as run:
            self.assertEqual(probe.sample('https://example.com')['http_status'], 302)
            args = run.call_args.args[0]
            self.assertNotIn('-L', args)
            self.assertNotIn('-k', args)
            self.assertEqual(args[1], '-q')

    def test_fixture_is_disposable_and_not_silently_reapplied(self):
        fixture = Path(__file__).with_name('fixture.sql').read_text()
        with sqlite3.connect(':memory:') as db:
            db.executescript(fixture)
            rows = db.execute('SELECT user_id, body FROM calendar182_eval_notes').fetchall()
            self.assertEqual(len(rows), 2)
            self.assertEqual(len({row[0] for row in rows}), 2)
            self.assertTrue(all('测试笔记' in row[1] for row in rows))
            with self.assertRaises(sqlite3.OperationalError):
                db.executescript(fixture)


if __name__ == '__main__':
    unittest.main()
