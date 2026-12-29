"""After a clean build run python3 _security/verify_publish.py [--live]. Read only."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--live', action='store_true', help='Check the custom domain after cutover')
live = parser.parse_args().live
host = 'ratedbykurt.com' if live else 'ratedbykurt.netlify.app'
root = Path(__file__).resolve().parents[1] / 'dist'
expected = dict(line.strip().split(': ',1) for line in
                (root / '_headers').read_text().split('/world/wishes*')[0].splitlines() if line.startswith('  '))


def same_file(response, local, filename):
    # Netlify optionally appends this specific loader to public index pages.
    expected_body = local.read()
    loader = (b'<script async src="/.netlify/scripts/hud?variant=public" data-nf-variant="public" '
              b'data-netlify-site-id="40dc077b-7610-4fb5-946e-bd31a9aa2f65" '
              b'data-app-host="app.netlify.com" data-account-tier="free"></script>\n')
    body = response.read(len(expected_body) + len(loader) + 1)
    return body == expected_body or (filename.name == 'index.html' and body == expected_body + loader)


def check(path):
    filename = root / path
    if filename.is_dir():
        filename /= 'index.html'
    partial = path.endswith('.mp4')
    request = Request('https://' + host + '/' + path,
                      headers={'Range': 'bytes=0-1023'} if partial else {})
    with urlopen(request, timeout=25) as response, filename.open('rb') as local:
        final = urlsplit(response.url)
        if (final.scheme, final.hostname) != ('https', host):
            raise ValueError('unexpected redirect')
        if partial and response.status == 206:
            if response.headers.get('Content-Range') != f'bytes 0-1023/{filename.stat().st_size}':
                raise ValueError('incorrect media range')
            if response.read(1025) != local.read(1024):
                raise ValueError('media sample mismatch')
        elif response.status != 200 or not same_file(response, local, filename):
            raise ValueError('file mismatch')
        elif partial:
            raise ValueError('range request returned full video')
        if filename.suffix == '.html':
            for key, value in expected.items():
                if response.headers.get(key) != value:
                    raise ValueError('unexpected ' + key)
            if path == 'world/wishes.html':
                if 'no-store' not in response.headers.get('Cache-Control', '') or 'noindex' not in response.headers.get('X-Robots-Tag', ''):
                    raise ValueError('moderation page cache or indexing policy missing')
    return path or '/'


pages = ['', 'world', 'world/', 'world/wishes.html']
pages += [p.name for p in root.glob('*.html') if p.name not in ('404.html','index.html')]
assets = ['world/' + f for f in ('game.js','main.js','db.js','shops.js','thanks.js',
          'moderation.js','intro-w.mp4','intro-t.mp4','quiet-tide.mp3')]
with ThreadPoolExecutor(max_workers=4) as pool:
    for checked in pool.map(check, pages + assets):
        print('OK', checked)
