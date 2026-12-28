"""Offline checks for the public static tree. Python 3.9+ and Node 18+."""
from pathlib import Path
from html.parser import HTMLParser
import subprocess
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
docs = root / 'docs'
files = {'.nojekyll', 'index.html', 'app.js', 'photos.js', 'style.css', 'bay.svg', 'rail.svg', 'coast.svg'}
assert {p.name for p in docs.iterdir()} == files
assert all(p.is_file() and not p.is_symlink() for p in docs.iterdir())
assert sum(p.stat().st_size for p in docs.iterdir()) < 250000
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
assert all(x in files or x=='data:,' or x in (repo, repo+'/issues') or
           (x.startswith('#') and x[1:] in ids) for x in links)
assert "connect-src 'none'" in html
for path in docs.glob('*.svg'):
    for element in ET.parse(path).iter():
        assert element.tag.split('}')[-1] not in ('image', 'script', 'foreignObject')
        for k, v in element.attrib.items():
            assert not k.startswith('on')
            if k.endswith('href'):
                assert v.startswith('#')
js = (docs / 'app.js').read_text() + (docs / 'photos.js').read_text()
for token in ('fetch(', 'sendBeacon', 'XMLHttpRequest', 'WebSocket', 'geolocation', 'innerHTML'):
    assert token not in js
subprocess.run(['node', '--check', str(docs / 'app.js')], check=True)
subprocess.run(['node', '--check', str(docs / 'photos.js')], check=True)
print('OK')
