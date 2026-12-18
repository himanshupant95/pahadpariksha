import pathlib
import re, pathlib
from bs4 import BeautifulSoup
DIST = pathlib.Path(__file__).resolve().parents[2] / 'dist'
EXCL = re.compile(r'खुद जाँचें|अभ्यास क्विज़|अक्सर पूछे|^स्रोत|आगे पढ़ें|यह पेज कैसे|यह पेज क्यों|अपनी वेबसाइट|दोहराव शृंखला|पिछली परीक्षाओं में पूछे|बाकी नए तथ्य|उपयोग की शर्त|मिलान शृंखला|टैप करें')
def heading_text(h): return re.sub(r'^\d+\s*', '', h.get_text(' ', strip=True))
def extract(page, keep_intro=True):
    s = BeautifulSoup((DIST / page / 'index.html').read_text(), 'html.parser')
    styles = ''.join(t.string or '' for t in s.find_all('style'))
    m = s.find('main')
    for t in m.find_all(['script', 'nav', 'aside', 'form', 'button', 'iframe', 'noscript', 'input', 'select', 'video', 'audio']): t.decompose()
    for c in list(m.find_all(recursive=False)):
        if c.find(class_='tg-join') or (c.get('class') and 'tg-join' in c.get('class')): c.decompose()
    for a in m.select('a[download]'):
        par = a.find_parent(['figure', 'div', 'p'])
        if par is not None and par.name != 'main': par.decompose()
    for t in m.find_all('img'):
        for at in ('srcset','sizes','loading'): t.attrs.pop(at, None)
        if not str(t.get('src', '')).startswith('/'): t.decompose()
        else: t['src'] = 'file://' + str(DIST) + t['src'].split('?')[0]
    for h in list(m.find_all('h2')):
        if h.decomposed if hasattr(h,'decomposed') else False: continue
        if not EXCL.search(heading_text(h)): continue
        par = h.parent
        first = par.find(['h2']) if par else None
        if par is not None and par.name in ('section', 'div', 'details') and first is h and par.name != 'main' and len(par.find_all('h2')) == 1:
            par.decompose(); continue
        # remove h2 and following siblings until next h2
        sib = h.next_sibling
        while sib is not None and not (getattr(sib, 'name', None) == 'h2'):
            nxt = sib.next_sibling; sib.extract(); sib = nxt
        h.decompose()
    for t in m.select('.crumbs, .author-box, .h-ennote, .share, .tg, .ad, [class*=cta], [class*=Cta], .related, .gkdl'): t.decompose()
    hdr = m.find('header')
    title = hdr.find('h1').get_text(' ', strip=True) if hdr and hdr.find('h1') else page
    if hdr: hdr.decompose()
    return title, styles, str(m)
