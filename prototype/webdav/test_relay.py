import base64
import http.client
import io
import json
import threading
import unittest
from urllib.error import HTTPError
from relay import ENDPOINT, Relay, check_connection, NoRedirect

XML = b'<d:multistatus xmlns:d="DAV:"><d:response><d:propstat><d:prop><d:resourcetype><d:collection/></d:resourcetype></d:prop><d:status>HTTP/1.1 200 OK</d:status></d:propstat></d:response></d:multistatus>'


class Response(io.BytesIO):
    status = 207


class Upstream:
    def __init__(self, raw=XML, status=207):
        self.raw, self.status, self.requests = raw, status, []

    def open(self, outgoing, timeout):
        self.requests.append(outgoing)
        response = Response(self.raw)
        response.status = self.status
        return response


class ConnectionTests(unittest.TestCase):
    def test_fixed_read_only_destination_and_no_data_returned(self):
        upstream = Upstream()
        status, result = check_connection('synthetic', 'not-real', upstream)
        self.assertEqual(status, 200)
        self.assertFalse(result['sync_tested'])
        outgoing = upstream.requests[0]
        self.assertEqual(outgoing.full_url, ENDPOINT)
        self.assertEqual(outgoing.method, 'PROPFIND')
        self.assertEqual(outgoing.get_header('Depth'), '0')
        self.assertEqual(outgoing.get_header('Authorization'),
                         'Basic ' + base64.b64encode(b'synthetic:not-real').decode())
        self.assertNotIn('not-real', json.dumps(result))
        self.assertIsNone(NoRedirect().redirect_request(None, None, None, None, None, None))

    def test_invalid_credentials_never_leave_process(self):
        for username, password in [('', 'x'), ('x:y', 'z'), ('x\r\n', 'z'), ('x', None)]:
            upstream = Upstream()
            self.assertEqual(check_connection(username, password, upstream)[0], 400)
            self.assertEqual(upstream.requests, [])

    def test_multistatus_is_not_automatically_success(self):
        for raw in (b'bad xml', b'x' * 65537, XML.replace(b'200 OK', b'403 Forbidden'),
                    b'<!DOCTYPE x><x/>', b'<x/>'):
            self.assertEqual(check_connection('x', 'y', Upstream(raw))[0], 502)
        self.assertEqual(check_connection('x', 'y', Upstream(status=200))[0], 502)

    def test_auth_and_redirect_errors_are_sanitized(self):
        class Failed:
            def __init__(self, code):
                self.code = code
            def open(self, *_args, **_kwargs):
                raise HTTPError(ENDPOINT, self.code, 'private details', {}, None)
        for code in (301, 401, 403, 429, 507):
            status, result = check_connection('x', 'secret', Failed(code))
            self.assertFalse(result['ok'])
            self.assertNotIn('private', json.dumps(result))
            self.assertEqual(status, 401 if code == 401 else 502)


class RelayTests(unittest.TestCase):
    def setUp(self):
        self.calls = []
        def checker(username, password):
            self.calls.append((username, password))
            return 200, {'ok': True, 'sync_tested': False}
        self.server = Relay(checker=checker)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()
        self.origin = f'http://127.0.0.1:{self.server.server_port}'

    def tearDown(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join()

    def call(self, method='POST', path='/check', origin=None, body=None, headers=None):
        connection = http.client.HTTPConnection('127.0.0.1', self.server.server_port, timeout=3)
        request_headers = {'Content-Type': 'application/json', 'Origin': origin or self.origin}
        request_headers.update(headers or {})
        connection.request(method, path, json.dumps(body or {'username': 'synthetic', 'appPassword': 'test-only'}), request_headers)
        response = connection.getresponse()
        result = response.status, response.read(), dict(response.getheaders())
        connection.close()
        return result

    def test_origin_host_and_destination_restrictions(self):
        self.assertEqual(self.call(origin='https://other.example')[0], 403)
        self.assertEqual(self.call(headers={'Host': 'evil.example'})[0], 403)
        self.assertEqual(self.call(body={'username': 'x', 'appPassword': 'y', 'endpoint': 'http://localhost/'})[0], 400)
        self.assertEqual(self.call(path='/write')[0], 404)
        self.assertEqual(self.calls, [])

    def test_read_only_check_and_rate_limit(self):
        status, body, headers = self.call()
        self.assertEqual(status, 200)
        self.assertTrue(json.loads(body)['ok'])
        self.assertEqual(headers['Cache-Control'], 'no-store')
        self.assertEqual(self.call()[0], 429)
        self.assertEqual(len(self.calls), 1)

    def test_page_has_no_remote_assets_or_password_storage(self):
        status, body, headers = self.call(method='GET', path='/')
        self.assertEqual(status, 200)
        self.assertIn(b'Test read-only connection', body)
        self.assertIn("connect-src 'self'", headers['Content-Security-Policy'])
        self.assertNotIn('Access-Control-Allow-Origin', headers)
        self.assertEqual(self.call(method='GET', path='/relay.py')[0], 404)


if __name__ == '__main__':
    unittest.main()
