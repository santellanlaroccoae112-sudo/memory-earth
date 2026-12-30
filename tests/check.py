"""Offline checks for the public static tree. Python 3.9+ and Node 18+."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import subprocess
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
docs = root / 'docs'
scanned = set(root.rglob('*.md'))
scanned.update(p for p in docs.rglob('*') if p.suffix.lower() in {'.html', '.js', '.css', '.svg'})
scanned.update(p for p in (root / '.github').rglob('*') if p.suffix.lower() in {'.yml', '.yaml', '.md'})
for path in scanned:
    content = path.read_text().casefold()
    assert '\u9752\u5c9b' not in content and ('qing' + 'dao') not in content, path
files = {'.nojekyll', 'index.html', 'app.js', 'photos.js', 'style.css', 'bay.svg', 'rail.svg', 'coast.svg'}
tracks = {f'song{i}.mp3' for i in range(12)}
files.update({'card.js', 'soundtrack.js', 'soundtrack.css'} | tracks)
credits = (root / 'MUSIC.md').read_text().splitlines()
for name in tracks:
    path = docs / name
    assert 0 < path.stat().st_size < 150000
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    assert any(row.startswith('|' + name + '|') and row.endswith('|' + digest + '|') for row in credits)
assert {p.name for p in docs.iterdir()} == files
assert all(p.is_file() and not p.is_symlink() for p in docs.iterdir())
assert sum(p.stat().st_size for p in docs.iterdir() if p.name not in tracks) < 250000
repo = 'https://github.com/santellanlaroccoae112-sudo/memory-earth'
ids, links = set(), set()


class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in ids
            ids.add(a['id'])
        for name in ('href', 'src'):
            if name in a:
                links.add(a[name])


html = (docs / 'index.html').read_text()
Page().feed(html)
assert {repo, repo+'/issues'} <= links
assets = {x for x in files if x.endswith(('.css', '.js'))}
versioned = {x + '?v=5' for x in assets}
assert versioned <= links
assert all(x in (files - assets) or x in versioned or x == 'data:,' or x in (repo, repo+'/issues') or
           (x.startswith('#') and x[1:] in ids) for x in links)
assert "media-src 'self' blob:; connect-src 'self'" in html
for path in docs.glob('*.svg'):
    for element in ET.parse(path).iter():
        assert element.tag.split('}')[-1] not in ('image', 'script', 'foreignObject')
        for k, v in element.attrib.items():
            assert not k.startswith('on')
            if k.endswith('href'):
                assert v.startswith('#')
js = (docs / 'app.js').read_text() + (docs / 'photos.js').read_text() + (docs / 'card.js').read_text()
for token in ('fetch(', 'sendBeacon', 'XMLHttpRequest', 'WebSocket', 'geolocation', 'innerHTML'):
    assert token not in js
subprocess.run(['node', '--check', str(docs / 'app.js')], check=True)
subprocess.run(['node', '--check', str(docs / 'photos.js')], check=True)
subprocess.run(['node', '--check', str(docs / 'card.js')], check=True)
score = (docs / 'soundtrack.js').read_text()
assert score.count('fetch(') == 1 and "fetch(key + '.mp3'," in score
assert 'Object.hasOwn(titles, key)' in score
assert "credentials: 'omit'" in score and "redirect: 'error'" in score
for token in ('sendBeacon', 'XMLHttpRequest', 'WebSocket', 'geolocation', 'innerHTML', 'https:', 'http:'):
    assert token not in score
subprocess.run(['node', '--check', str(docs / 'soundtrack.js')], check=True)
print('OK')
