"""Credential-free browser preflight probe; never reads or writes cloud files."""
import argparse
import json
import subprocess
from urllib.parse import urlsplit


def validate_url(value, origin=False):
    parts = urlsplit(value)
    if (parts.scheme != 'https' or not parts.hostname or parts.username
            or parts.password or parts.query or parts.fragment
            or any(ord(char) <= 32 or ord(char) == 127 for char in value)
            or (origin and parts.path not in ('', '/'))):
        raise ValueError('Use an HTTPS address without credentials, queries or fragments; origin must have no path')
    # Validate port syntax too.
    parts.port
    return f'https://{parts.netloc}' if origin else value


def assess(raw, origin, method, requested_headers):
    # curl can emit interim responses. Only inspect the final header block.
    blocks = raw.replace('\r\n', '\n').strip().split('\n\n')
    block = next((item for item in reversed(blocks) if item.startswith('HTTP/')), '')
    lines = block.splitlines()
    try:
        status = int(lines[0].split()[1])
    except (IndexError, ValueError):
        return {'preflight_allowed': False, 'reason': 'invalid_response'}
    headers = {}
    for line in lines[1:]:
        if ':' in line:
            name, value = line.split(':', 1)
            name = name.strip().lower()
            headers[name] = headers.get(name, '') + (',' if name in headers else '') + value.strip()
    allow_origin = headers.get('access-control-allow-origin', '')
    methods = {item.strip() for item in headers.get('access-control-allow-methods', '').split(',')}
    allowed_headers = {item.strip().lower() for item in headers.get('access-control-allow-headers', '').split(',')}
    # Authorization requires explicit permission, even with an allow-headers wildcard.
    allowed = (200 <= status < 300 and allow_origin in (origin, '*')
               and method in methods and set(requested_headers) <= allowed_headers)
    return {'http_status': status, 'preflight_allowed': allowed,
            'reason': 'preflight_headers_allow_request' if allowed else 'preflight_rejected_or_missing_permissions'}


def probe(endpoint, origin, method):
    endpoint = validate_url(endpoint)
    origin = validate_url(origin, origin=True)
    headers = ['authorization', 'content-type']
    headers += ['depth'] if method == 'PROPFIND' else ['if-match', 'if-none-match']
    try:
        result = subprocess.run([
            'curl', '-q', '--noproxy', '*', '--proto', '=https', '--silent',
            '--max-time', '15', '--request', 'OPTIONS',
            '--header', f'Origin: {origin}',
            '--header', f'Access-Control-Request-Method: {method}',
            '--header', 'Access-Control-Request-Headers: ' + ','.join(headers),
            '--dump-header', '-', '--output', '/dev/null', '--', endpoint,
        ], capture_output=True, text=True, timeout=18)
    except (FileNotFoundError, subprocess.TimeoutExpired):
        return {'method': method, 'preflight_allowed': False, 'reason': 'curl_unavailable_or_timeout'}
    if result.returncode:
        return {'method': method, 'preflight_allowed': False,
                'reason': 'transport_failure', 'curl_exit_code': result.returncode}
    return {'method': method, **assess(result.stdout, origin, method, headers)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('endpoint', help='Public HTTPS WebDAV endpoint; no credentials')
    parser.add_argument('--origin', required=True, help='Actual Calendar HTTPS origin without a path')
    args = parser.parse_args()
    try:
        results = [probe(args.endpoint, args.origin, method) for method in ('PROPFIND', 'PUT')]
    except ValueError as error:
        parser.error(str(error))
    print(json.dumps({'checks': results, 'authenticated_access_tested': False,
                      'sync_tested': False, 'mainland_access_verified': False}, indent=2))


if __name__ == '__main__':
    main()
