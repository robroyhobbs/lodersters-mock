#!/usr/bin/env python3
"""Build the deployable site with self-hosted images and fonts.

Usage: python scripts/localize_assets.py <source_dir> <output_dir>

- Copies the site into <output_dir> (skipping .git, .github, scripts).
- Downloads every image referenced from cdn.prod.website-files.com into assets/img/,
  converting large images to WebP when Pillow is installed.
- Downloads the Google Fonts CSS and font files into assets/fonts/ and points the page at them,
  so visitors make no requests to Google.
- Leaves Open Graph image tags pointing at the absolute CDN URL.
- If any download fails, that reference keeps its original URL and the build continues.
"""
import hashlib
import io
import os
import re
import shutil
import sys
import urllib.parse
import urllib.request

CDN_RE = re.compile(r'https://cdn\.prod\.website-files\.com/[^"\')\s<>]+')
FONT_LINK_RE = re.compile(r'<link rel="stylesheet" href="(https://fonts\.googleapis\.com/css2\?[^"]+)">')
PRECONNECT_RE = re.compile(r'\s*<link rel="preconnect" href="https://fonts\.(googleapis|gstatic)\.com"[^>]*>')
OG_RE = re.compile(r'<meta property="og:image" content="[^"]+">')
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
SKIP = {'.git', '.github', 'scripts', '_site', 'README.md'}
MAX_WIDTH = 2000
ASSET_FILES = ('assets/js/site.js', 'assets/css/site.css')


def text_files(dst):
    pages = sorted(f for f in os.listdir(dst) if f.endswith('.html'))
    return pages + [f for f in ASSET_FILES if os.path.exists(os.path.join(dst, f))]

OFFLINE = os.environ.get('LOCALIZE_OFFLINE_TEST') == '1'


def fetch(url):
    if OFFLINE:
        if 'fonts.googleapis.com' in url:
            return b"@font-face{font-family:'IBM Plex Sans';font-weight:400;src:url(https://fonts.gstatic.com/s/test/v1/plex.woff2) format('woff2');}"
        try:
            from PIL import Image
            buf = io.BytesIO()
            Image.new('RGBA', (2400, 1200), (200, 210, 222, 255)).save(buf, 'PNG')
            return buf.getvalue()
        except ImportError:
            return b'offline-test'
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def safe_name(url):
    base = urllib.parse.unquote(url.split('?')[0].rsplit('/', 1)[-1])
    stem, ext = os.path.splitext(base)
    stem = re.sub(r'^[0-9a-f]{20,}_', '', stem)            # drop Webflow id prefix
    stem = re.sub(r'^[0-9a-f]{20,}_', '', stem)            # some files have two
    stem = re.sub(r'[^A-Za-z0-9]+', '-', stem).strip('-').lower() or 'image'
    digest = hashlib.sha1(url.encode()).hexdigest()[:6]
    return f'{stem}-{digest}', ext.lower()


def optimise(data, ext):
    """Return (bytes, extension). Resize and convert raster images to WebP when Pillow is available."""
    if ext in ('.svg', '.gif'):
        return data, ext
    try:
        from PIL import Image
    except ImportError:
        return data, ext
    try:
        im = Image.open(io.BytesIO(data))
        im.load()
    except Exception:
        return data, ext
    if im.width > MAX_WIDTH:
        h = round(im.height * MAX_WIDTH / im.width)
        im = im.resize((MAX_WIDTH, h), Image.LANCZOS)
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA' if 'A' in im.getbands() or im.mode == 'P' else 'RGB')
    out = io.BytesIO()
    im.save(out, 'WEBP', quality=82, method=6)
    return out.getvalue(), '.webp'


def copy_site(src, dst):
    if os.path.exists(dst):
        shutil.rmtree(dst)
    os.makedirs(dst)
    for name in os.listdir(src):
        if name in SKIP:
            continue
        s, d = os.path.join(src, name), os.path.join(dst, name)
        if os.path.isdir(s):
            shutil.copytree(s, d)
        else:
            shutil.copy2(s, d)


def localize_images(dst):
    urls = set()
    contents = {}
    for rel in text_files(dst):
        path = os.path.join(dst, rel)
        if not os.path.exists(path):
            continue
        text = open(path, encoding='utf-8').read()
        contents[rel] = text
        scan = OG_RE.sub('', text) if rel.endswith('.html') else text
        urls.update(CDN_RE.findall(scan))

    img_dir = os.path.join(dst, 'assets', 'img')
    os.makedirs(img_dir, exist_ok=True)
    mapping = {}
    for url in sorted(urls):
        try:
            data = fetch(url)
            stem, ext = safe_name(url)
            data, ext = optimise(data, ext)
            fname = stem + ext
            with open(os.path.join(img_dir, fname), 'wb') as f:
                f.write(data)
            mapping[url] = 'assets/img/' + fname
            print(f'  image  {len(data) // 1024:>5} KB  {fname}')
        except Exception as e:
            print(f'  WARN   kept remote URL for {url} ({e})')

    for rel, text in contents.items():
        og = OG_RE.findall(text) if rel.endswith('.html') else []
        for i, tag in enumerate(og):
            text = text.replace(tag, f'@@OG{i}@@')
        for url, local in mapping.items():
            # site.js and index.html both run at the site root; CSS lives in assets/css/
            prefix = '../../' if rel.endswith('.css') else './'
            text = text.replace(url, prefix + local)
        for i, tag in enumerate(og):
            text = text.replace(f'@@OG{i}@@', tag)
        with open(os.path.join(dst, rel), 'w', encoding='utf-8') as f:
            f.write(text)
    return mapping


def localize_fonts(dst):
    pages = [os.path.join(dst, f) for f in sorted(os.listdir(dst)) if f.endswith('.html')]
    font_url = None
    for path in pages:
        m = FONT_LINK_RE.search(open(path, encoding='utf-8').read())
        if m:
            font_url = m.group(1)
            break
    if not font_url:
        return
    try:
        css = fetch(font_url).decode('utf-8')
        font_dir = os.path.join(dst, 'assets', 'fonts')
        os.makedirs(font_dir, exist_ok=True)

        def repl(mm):
            url = mm.group(1)
            name = hashlib.sha1(url.encode()).hexdigest()[:10] + '.woff2'
            with open(os.path.join(font_dir, name), 'wb') as f:
                f.write(fetch(url))
            return f'url(../fonts/{name})'

        css = re.sub(r'url\((https://fonts\.gstatic\.com/[^)]+)\)', repl, css)
        with open(os.path.join(dst, 'assets', 'css', 'fonts.css'), 'w', encoding='utf-8') as f:
            f.write(css)
        for path in pages:
            html = open(path, encoding='utf-8').read()
            html = FONT_LINK_RE.sub('<link rel="stylesheet" href="./assets/css/fonts.css">', html)
            html = PRECONNECT_RE.sub('', html)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(html)
        print(f'  fonts  {len(os.listdir(font_dir))} files self-hosted for {len(pages)} pages')
    except Exception as e:
        print(f'  WARN   kept Google Fonts link ({e})')


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src, dst = sys.argv[1], sys.argv[2]
    copy_site(src, dst)
    print('Localizing images')
    localize_images(dst)
    print('Localizing fonts')
    localize_fonts(dst)
    print('Done:', dst)


if __name__ == '__main__':
    main()
