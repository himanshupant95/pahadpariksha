#!/usr/bin/env python3
"""Subject tests from real UKPSC papers (final or amended key only): 50 questions each.
Source: src/data/pyq/*.json. Skips match-the-list, deleted, provisional-key, "current holder" and changed-since questions.
Run: python3 scripts/subject-tests-build.py"""
import difflib, json, pathlib, random, re
R = pathlib.Path(__file__).resolve().parent.parent / 'src/data'
SETS = {
  'uttarakhand-itihas-1': ('itihas', {'इतिहास'}, 7),
  'uttarakhand-bhugol-1': ('bhugol', {'भूगोल', 'पर्यावरण', 'आपदा', 'वन', 'परियोजना', 'कृषि', 'जनगणना'}, 7),
  'uttarakhand-rajvyavastha-1': ('rajvyavastha', {'राजव्यवस्था', 'पंचायती राज'}, 9),
}
RARE = {'itihas': 9, 'bhugol': 9, 'rajvyavastha': 1}
STALE = re.compile(r'वर्तमान|अभी|हाल ही|2025|2026|प्रथम चरण')
# odd or fragile questions, read by hand
SKIP = {'uttarakhand-constable-2022-73', 'ro-aro-accounts-2024-56', 'ag-ro-aro-2021-98', 'dso-2025-65', 'lower-pcs-2021-pre-46', 'cfo-2021-90', 'eo-tri-2023-115', 'aps-2024-main-59', 'draftsman-2023-125'}
norm = lambda s: re.sub(r'[\s\W]+', '', s)
clean = lambda s: re.sub(r'\s*;\s*', ', ', s).strip()
papers = sorted((json.loads(f.read_text()) for f in (R / 'pyq').glob('*.json')), key=lambda p: p['slug'])
for slug, (unit, tags, cap) in SETS.items():
    pool = []
    for p in papers:
        if p.get('official') is False or 'औपबंधिक' in p.get('keyType', ''): continue
        for q in p['questions']:
            if q['t'] not in tags or q['a'] is None or q.get('m') or q.get('now') or q.get('tail') or len(q['o']) != 4 or not q.get('e'): continue
            if STALE.search(q['q']) or f"{p['slug']}-{q['n']}" in SKIP: continue
            pool.append((p, q))
    toks = lambda q: set(re.findall(r'[\u0900-\u097F]{4,}', q['q'] + ' ' + q['o'][q['a']]))
    df = {}
    for _, q in pool:
        for w in toks(q): df[w] = df.get(w, 0) + 1
    rng = random.Random(slug); rng.shuffle(pool); used = set()
    out, per = [], {}
    for p, q in pool:
        link = (q.get('link') or '').split('#')[0]
        if per.get(link, 0) >= cap or per.get(p['slug'], 0) >= 5: continue
        k = norm(q['q'])
        if any(difflib.SequenceMatcher(None, k, norm(x['q'])).ratio() > .72 for x in out): continue
        a = norm(q['o'][q['a']])
        if any(norm(x['options'][x['answer']]) == a and len(set(re.findall(r'\w{4,}', q['q'])) & set(re.findall(r'\w{4,}', x['q']))) > 2 for x in out): continue
        rare = {w for w in toks(q) if df[w] <= RARE[unit]}  # one question per place, person or event
        if rare & used: continue
        used |= rare
        per[link] = per.get(link, 0) + 1; per[p['slug']] = per.get(p['slug'], 0) + 1
        st = [clean(s if isinstance(s, str) else ' '.join(s)) for s in q.get('st') or []]
        out.append({'u': unit, 'id': f"{p['slug']}-{q['n']}", 'q': clean(q['q']), 'st': st, 'options': q['o'], 'answer': q['a'],
                    'explain': clean(q['e']) + f" (पूछा गया: {p['short']})", 'href': q.get('link') or ''})
        if len(out) == 50: break
    assert len(out) == 50, (slug, len(out), len(pool))
    (R / 'mock' / f'{slug}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(slug, len(pool), len(per))
