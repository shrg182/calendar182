"""Loopback-only, read-only Nutstore connection check. No Calendar integration."""
import argparse
import base64
import json
from pathlib import Path
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib import error, request
from xml.etree import ElementTree

ENDPOINT = 'https://dav.jianguoyun.com/dav/'
MAX_BODY = 8192
MAX_RESPONSE = 65536


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *_args, **_kwargs):
        return None


def check_connection(username, app_password, opener=None):
    if (not isinstance(username, str) or not isinstance(app_password, str)
            or not username or not app_password or len(username) > 512
            or len(app_password) > 1024 or ':' in username
            or any(ord(char) < 32 for char in username + app_password)):
        return 400, {'ok': False, 'code': 'invalid_credentials'}
    authorization = base64.b64encode(f'{username}:{app_password}'.encode()).decode()
    outgoing = request.Request(ENDPOINT, method='PROPFIND', data=(
        b'<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop>'
        b'<d:resourcetype/></d:prop></d:propfind>'), headers={
            'Authorization': 'Basic ' + authorization,
            'Depth': '0', 'Content-Type': 'application/xml; charset=utf-8',
        })
    # Fixed HTTPS destination, no ambient proxy, no redirects, default TLS checks.
    opener = opener or request.build_opener(request.ProxyHandler({}), NoRedirect())
    try:
        with opener.open(outgoing, timeout=15) as response:
            if response.status != 207:
                return 502, {'ok': False, 'code': 'unexpected_provider_response'}
            raw = response.read(MAX_RESPONSE + 1)
        if len(raw) > MAX_RESPONSE or b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():
            return 502, {'ok': False, 'code': 'invalid_provider_response'}
        root = ElementTree.fromstring(raw)
        if root.tag != '{DAV:}multistatus':
            return 502, {'ok': False, 'code': 'invalid_provider_response'}
        # A 207 alone is not success: properties can individually fail.
        for propstat in root.findall('{DAV:}response/{DAV:}propstat'):
            status = propstat.findtext('{DAV:}status', '').split()
            if (len(status) >= 2 and status[1] == '200'
                    and propstat.find('{DAV:}prop/{DAV:}resourcetype/{DAV:}collection') is not None):
                return 200, {'ok': True, 'code': 'read_only_connection_verified',
                             'write_tested': False, 'sync_tested': False}
        return 502, {'ok': False, 'code': 'collection_access_not_verified'}
    except error.HTTPError as problem:
        status = problem.code
        problem.close()
        code = {401: 'authorization_failed', 403: 'access_denied',
                429: 'provider_rate_limit', 507: 'provider_quota'}.get(status, 'provider_http_error')
        return (401 if status == 401 else 502), {'ok': False, 'code': code}
    except (error.URLError, TimeoutError, OSError, ElementTree.ParseError):
        return 502, {'ok': False, 'code': 'provider_connection_or_response_failed'}


class Relay(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, port=0, checker=check_connection):
        super().__init__(('127.0.0.1', port), Handler)
        self.checker = checker
        self.check_lock = threading.Lock()
        self.last_check = float('-inf')


class Handler(BaseHTTPRequestHandler):
    def setup(self):
        super().setup()
        self.connection.settimeout(10)

    def log_message(self, *_args):
        pass

    def send(self, status, data, content_type='application/json'):
        raw = data if isinstance(data, bytes) else json.dumps(data).encode()
        self.send_response(status)
        self.send_header('Content-Type', content_type + '; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Content-Security-Policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(raw)

    def guard(self, write=False):
        host = f'127.0.0.1:{self.server.server_port}'
        if (self.headers.get('Host') != host or
                (write and self.headers.get('Origin') != 'http://' + host)):
            self.send(403, {'ok': False, 'code': 'origin_or_host_rejected'})
            return False
        return True

    def do_GET(self):
        if not self.guard():
            return
        files = {'/': ('relay.html', 'text/html'), '/relay.js': ('relay.js', 'text/javascript')}
        asset = files.get(self.path)
        if asset is None:
            self.send(404, {'ok': False, 'code': 'not_found'})
        else:
            self.send(200, Path(__file__).with_name(asset[0]).read_bytes(), asset[1])

    def do_POST(self):
        self.close_connection = True
        if not self.guard(write=True):
            return
        if self.path != '/check':
            self.send(404, {'ok': False, 'code': 'not_found'})
            return
        if (self.headers.get('Content-Type', '').split(';')[0] != 'application/json'
                or self.headers.get('Transfer-Encoding')):
            self.send(400, {'ok': False, 'code': 'invalid_request'})
            return
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= MAX_BODY:
                raise ValueError()
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError()
            body = json.loads(raw)
            if not isinstance(body, dict) or set(body) != {'username', 'appPassword'}:
                raise ValueError()
        except (ValueError, UnicodeError, socket.timeout):
            self.send(400, {'ok': False, 'code': 'invalid_request'})
            return
        if not self.server.check_lock.acquire(blocking=False):
            self.send(429, {'ok': False, 'code': 'check_busy'})
            return
        try:
            if time.monotonic() - self.server.last_check < 5:
                self.send(429, {'ok': False, 'code': 'wait_before_retry'})
                return
            self.server.last_check = time.monotonic()
            status, result = self.server.checker(body['username'], body['appPassword'])
            self.send(status, result)
        finally:
            body.clear()
            self.server.check_lock.release()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8793)
    args = parser.parse_args()
    with Relay(args.port) as server:
        print(f'Read-only Nutstore test: http://127.0.0.1:{server.server_port}/', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
