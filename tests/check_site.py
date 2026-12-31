"""Checks local links, ids, headings, picture descriptions and sizes on every page."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re

ROOT = Path(__file__).resolve().parents[1]
PAGES = ['index', 'builder', 'connector', 'storyteller', 'explorer', 'reviews', 'contact']


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.refs, self.images, self.buttons, self.h1 = [], [], [], [], 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a: self.ids.append(a['id'])
        if tag == 'h1': self.h1 += 1
        self.refs += [a[k] for k in ('src', 'href') if a.get(k)]
        self.refs += [p.split()[0] for p in a.get('srcset', '').split(',') if p.strip()]
        if tag == 'img': self.images.append(a)
        if tag == 'button': self.buttons.append(a)


def check():
    errors = []
    for path in [ROOT / f'{p}.html' for p in PAGES] + sorted(ROOT.glob('projects/*.html')):
        text = path.read_text(encoding='utf-8'); page = Page(text); where = path.name
        moved = 'http-equiv="refresh"' in text
        if not moved and page.h1 != 1: errors.append(f'{where}: expected one h1')
        if len(page.ids) != len(set(page.ids)): errors.append(f'{where}: duplicate ids')
        for i in page.images:
            if 'alt' not in i or not i.get('width') or not i.get('height'): errors.append(f'{where}: picture without description or size {i.get("src")}')
        for b in page.buttons:
            if b.get('type') != 'button': errors.append(f'{where}: button without type')
        for ref in page.refs:
            u = urlsplit(ref)
            if u.scheme or u.netloc: continue
            if not u.path:
                if u.fragment not in page.ids: errors.append(f'{where}: missing anchor {ref}')
            elif not (path.parent / unquote(u.path)).exists(): errors.append(f'{where}: missing {ref}')
    for css in (ROOT / 'css').glob('*.css'):
        for ref in re.findall(r'url\(([^)#]+)\)', css.read_text(encoding='utf-8')):
            if not (css.parent / ref.strip('"\'')).exists(): errors.append(f'{css.name}: missing {ref}')
    for js in (ROOT / 'js').glob('*.js'):
        for ref in re.findall(r"'(img/[^']+)'", js.read_text(encoding='utf-8')):
            if not (ROOT / ref).exists(): errors.append(f'{js.name}: missing {ref}')
    return errors


if __name__ == '__main__':
    problems = check()
    print('\n'.join(problems) or 'All pages passed.')
    raise SystemExit(bool(problems))
