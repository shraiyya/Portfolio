from html.parser import HTMLParser
from pathlib import Path
import subprocess
from urllib.parse import urlsplit
class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.targets = []
        self.scripts = []
        self.in_script = False
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        element_id = attributes.get('id')
        if element_id:
            assert element_id not in self.ids, element_id
            self.ids.add(element_id)
        for attr in ('href','src','aria-controls'):
            if attr in attributes:
                self.targets.append((attr,attributes[attr]))
        if tag == 'script' and 'src' not in attributes:
            self.in_script = True
    def handle_data(self, data):
        if self.in_script:
            self.scripts.append(data)
    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_script = False

html=Path('index.html').read_text()
page=Page()
page.feed(html)
for attr, target in page.targets:
    url=urlsplit(target)
    if attr == 'aria-controls':
        assert target in page.ids, target
    elif not url.scheme and not url.netloc:
        if url.path:
            assert Path(url.path).is_file() or (Path(url.path)/'index.html').is_file(), target
        elif url.fragment:
            assert url.fragment in page.ids, target
assert sum('aws.amazon.com/blogs' in target for _,target in page.targets) == 2
assert 'Innovation Center' not in html and 'AI/ML Consultant at AWS' in html
assert '—' not in html and '–' not in html
subprocess.run(['node', '--check', '-'], input='\n'.join(page.scripts), text=True, check=True)
print(f'All {len(page.ids)} element IDs and {len(page.targets)} links and assets validated.')
