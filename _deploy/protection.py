"""Generate Netlify response policy from the actual public build."""
from base64 import b64encode
from hashlib import sha256
from html.parser import HTMLParser


class Scripts(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inline = False
        self.hashes = set()

    def handle_starttag(self, tag, attrs):
        if tag == 'script':
            self.inline = 'src' not in dict(attrs)

    def handle_data(self, data):
        if self.inline and data.strip():
            digest = b64encode(sha256(data.encode()).digest()).decode()
            self.hashes.add("'sha256-" + digest + "'")

    def handle_endtag(self, tag):
        if tag == 'script':
            self.inline = False


def write_headers(out, preview):
    scripts = Scripts()
    for page in sorted(out.rglob('*.html')):
        scripts.feed(page.read_text(encoding='utf-8'))
    scripts.close()
    policy = [
        "default-src 'self'", "base-uri 'self'", "object-src 'none'",
        "frame-ancestors 'none'", "form-action 'self' mailto:",
        "script-src 'self' https://gc.zgo.at " + ' '.join(sorted(scripts.hashes)),
        "script-src-attr 'none'", "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:", "font-src 'self' data:",
        "media-src 'self' blob: data:", "worker-src 'self' blob:",
        "frame-src https://www.youtube-nocookie.com https://embed.podcasts.apple.com",
        "connect-src 'self' https://gc.zgo.at https://ratedbykurt.goatcounter.com "
        "https://firestore.googleapis.com https://identitytoolkit.googleapis.com "
        "https://securetoken.googleapis.com https://*.peerjs.com wss://*.peerjs.com blob: data:"
    ]
    lines = ['/*', '  Content-Security-Policy: ' + '; '.join(policy),
             '  X-Frame-Options: DENY', '  X-Content-Type-Options: nosniff',
             '  Referrer-Policy: strict-origin-when-cross-origin',
             '  Permissions-Policy: camera=(), microphone=(), geolocation=(), usb=()']
    if preview:
        lines.append('  X-Robots-Tag: noindex')
    lines.extend(['/world/wishes*', '  Cache-Control: private, no-store',
                  '  X-Robots-Tag: noindex, nofollow'])
    if max(map(len, lines)) > 2000:
        raise ValueError('Check header size before publishing')
    (out / '_headers').write_text('\n'.join(lines) + '\n', encoding='utf-8')
