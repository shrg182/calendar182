"""Measure unauthenticated HTTPS reachability; never tests database sync."""
import argparse
import json
import statistics
import subprocess
import urllib.parse


def sample(url):
    # curl uses the system trust configuration that passed the initial check.
    # Disable .curlrc, proxies and redirects; never disable certificate checks.
    try:
        run = subprocess.run([
            'curl', '-q', '--noproxy', '*', '--proto', '=https',
            '--silent', '--max-time', '10', '--output', '/dev/null',
            '--write-out', '%{http_code} %{time_total}', '--', url,
        ], capture_output=True, text=True, timeout=12)
    except FileNotFoundError:
        return {'transport_error': True, 'reason': 'curl_not_installed'}
    except subprocess.TimeoutExpired:
        return {'transport_error': True, 'reason': 'process_timeout'}
    fields = run.stdout.split()
    result = {'curl_exit_code': run.returncode}
    if len(fields) == 2:
        try:
            result['elapsed_ms'] = round(float(fields[1]) * 1000)
            status = int(fields[0])
            if run.returncode == 0 and 100 <= status <= 599:
                result['http_status'] = status
                return result
        except ValueError:
            pass
    result['transport_error'] = True
    result['reason'] = {6: 'dns', 7: 'connection', 28: 'timeout',
                        35: 'tls_handshake', 60: 'certificate_validation'}.get(
                            run.returncode, 'transport_or_output_error')
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url', help='Public HTTPS app or project gateway URL; no credentials')
    parser.add_argument('--network', required=True, help='Non-identifying label, e.g. mainland-mobile')
    parser.add_argument('--samples', type=int, default=10, choices=range(1, 21))
    args = parser.parse_args()
    url = urllib.parse.urlsplit(args.url)
    if (url.scheme != 'https' or not url.hostname or url.username or url.password
            or url.query or url.fragment):
        parser.error('Use an HTTPS URL without credentials, query parameters, or fragments')
    results = [sample(args.url) for _ in range(args.samples)]
    reached = [r['elapsed_ms'] for r in results if 'http_status' in r]
    print(json.dumps({
        'scope': 'unauthenticated HTTPS reachability only; not sync or login acceptance',
        'network': args.network, 'host': url.hostname,
        'http_response_count': len(reached), 'sample_count': args.samples,
        'median_response_ms': statistics.median(reached) if reached else None,
        'results': results,
    }, indent=2))


if __name__ == '__main__':
    main()
