"""Package only tracked public assets. Run from the repository root."""
from html.parser import HTMLParser
from pathlib import Path
from protection import write_headers
import os
import re
import shutil
import subprocess
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist"
PUBLIC = {".html", ".js", ".css", ".woff2", ".webp", ".png", ".jpg",
          ".jpeg", ".gif", ".ico", ".avif", ".svg", ".mp3", ".mp4", ".webm"}
EXTRA = {"robots.txt", "sitemap.xml", "world/three-LICENSE.txt", "world/peerjs-LICENSE.txt", "world/img/flags/LICENSE.txt"}
REQUIRED = EXTRA | {
    "world/moderation.js", "world/fire.mp3", "world/db.js", "world/wishes.html", "world/peerjs.min.js",
    "index.html", "404.html", "fonts.css", "favicon.jpg", "og.jpg",
    "world/index.html", "world/main.js", "world/style.css", "world/game.js",
    "world/data.js", "world/shops.js", "world/world.js", "world/quiet-tide.mp3",
    "world/three.module.min.js", "world/BufferGeometryUtils.js",
    "world/RoundedBoxGeometry.js", "world/intro-t.mp4", "world/intro-w.mp4",
    "world/intro-t.jpg", "world/intro-w.jpg",
}


def public_file(path):
    return path.as_posix() in EXTRA or (
        path.suffix.lower() in PUBLIC
        and (len(path.parts) == 1 or path.parts[0] == "world")
        and not any(part.startswith((".", "_")) for part in path.parts)
    )


class References(HTMLParser):
    def __init__(self, base, required):
        super().__init__()
        self.base = "/" + base.as_posix()
        self.required = required

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in {"href", "src", "poster"} or not value:
                continue
            ref = urlsplit(urljoin(self.base, value))
            if ref.scheme or ref.netloc:
                continue
            path = ref.path.lstrip("/")
            if ref.path.endswith("/"):
                path += "index.html"
            self.required.add(path)


def build():
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT)
    files = {Path(p) for p in tracked.decode().split("\0") if p}
    files = {p for p in files if public_file(p)}
    for path in files:
        src = ROOT / path
        if src.resolve() != src or not src.is_file() or not src.stat().st_size:
            raise SystemExit(f"Invalid public file {path}")
        with src.open("rb") as stream:
            if stream.read(80).startswith(b"version https://git-lfs.github.com/spec/"):
                raise SystemExit(f"Missing LFS content for {path}")

    required = set(REQUIRED)
    for path in files:
        if path.suffix == ".html":
            References(path, required).feed((ROOT / path).read_text(encoding="utf-8"))
    for loc in ElementTree.parse(ROOT / "sitemap.xml").iterfind(".//{*}loc"):
        path = urlsplit(loc.text).path
        required.add(path.lstrip("/") + ("index.html" if path.endswith("/") else ""))
    fonts = (ROOT / "fonts.css").read_text(encoding="utf-8")
    required.update(re.findall(r"url\(['\"]?([\w.-]+\.woff2)", fonts))
    data = (ROOT / "world/data.js").read_text(encoding="utf-8")
    for name in re.findall(r"(?:\bp\('[^']+',\s*|\b(?:room|img):\s*)'([\w-]+)'", data):
        required.add(f"world/img/{name}.webp")
    missing = required - {p.as_posix() for p in files}
    if missing:
        raise SystemExit("Missing public files " + ", ".join(sorted(missing)))

    # Netlify keeps dist from the previous deploy in its build cache.
    if os.environ.get("NETLIFY") == "true" and OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    if OUTPUT.exists():
        raise SystemExit("Use a clean checkout without a pre-existing dist directory")
    OUTPUT.mkdir()
    for path in sorted(files):
        target = OUTPUT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / path, target)
    # Netlify can serve /world without redirecting it to /world/. Keep imports,
    # images and audio relative to the town directory on both URLs.
    for route in ("/", "/world/"):
        page = OUTPUT / route.lstrip("/") / "index.html"
        html = page.read_text(encoding="utf-8")
        tags = []
        if route == "/world/" and not re.search(r"<base\b", html, re.I):
            tags.append('<base href="/world/">')
        if not re.search(r"""rel=["']canonical["']""", html, re.I):
            tags.append(f'<link rel="canonical" href="https://ratedbykurt.com{route}">')
        if tags:
            html, count = re.subn(r"(<head\b[^>]*>)", lambda m: m[1] + "".join(tags),
                                  html, count=1, flags=re.I)
            if count != 1:
                raise SystemExit(f"Cannot set base and canonical URL on {route}")
            page.write_text(html, encoding="utf-8")
    write_headers(OUTPUT, os.environ.get("CONTEXT") in {"branch-deploy", "deploy-preview"})
    print(f"Built {len(files)} public files. Verified {len(required)} required assets.")


if __name__ == "__main__":
    build()
