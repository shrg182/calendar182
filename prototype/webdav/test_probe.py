import unittest
from unittest.mock import patch
import subprocess
from probe import assess, probe, validate_url


class ProbeTests(unittest.TestCase):
    def test_reject_credentials_and_header_injection(self):
        for value in ('http://example.com/', 'https://user:pass@example.com/',
                      'https://example.com/?token=x', 'https://example.com/#x',
                      'https://example.com/\r\nX: y', 'https://example.com:bad/'):
            with self.assertRaises(ValueError):
                validate_url(value)
        with self.assertRaises(ValueError):
            validate_url('https://example.com/calendar/', origin=True)

    def test_unauthorized_and_redirect_are_not_success(self):
        for status in (301, 401, 403, 500):
            self.assertFalse(assess(f'HTTP/1.1 {status} Response\r\n',
                                   'https://calendar.example', 'PUT', [])['preflight_allowed'])

    def test_explicit_permissions_required(self):
        raw = ('HTTP/1.1 204 No Content\r\nAccess-Control-Allow-Origin: https://calendar.example\r\n'
               'Access-Control-Allow-Methods: PROPFIND, PUT\r\n'
               'Access-Control-Allow-Headers: Authorization, Content-Type, Depth\r\n')
        self.assertTrue(assess(raw, 'https://calendar.example', 'PROPFIND', ['authorization', 'depth'])['preflight_allowed'])
        self.assertFalse(assess(raw, 'https://other.example', 'PROPFIND', ['authorization'])['preflight_allowed'])
        self.assertFalse(assess(raw, 'https://calendar.example', 'PUT', ['if-match'])['preflight_allowed'])
        self.assertFalse(assess(raw.replace('Authorization, Content-Type, Depth', '*'),
                               'https://calendar.example', 'PROPFIND', ['authorization'])['preflight_allowed'])

    @patch('probe.subprocess.run')
    def test_probe_only_sends_credential_free_options(self, run):
        run.return_value = subprocess.CompletedProcess([], 0, 'HTTP/1.1 401 Unauthorized\r\n', '')
        self.assertFalse(probe('https://dav.example/dav/', 'https://calendar.example', 'PUT')['preflight_allowed'])
        command = run.call_args.args[0]
        self.assertEqual(command[command.index('--request') + 1], 'OPTIONS')
        self.assertNotIn('--location', command)
        self.assertNotIn('--insecure', command)
        self.assertNotIn('--user', command)
        self.assertIn('-q', command)


if __name__ == '__main__':
    unittest.main()
