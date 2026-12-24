#!/usr/bin/env python3
"""UKSSSC full tests 2 and 3: 100 new questions each, official split 20 Hindi / 40 GS + reasoning / 40 Uttarakhand.
Self-made, not previous-year questions. Rows: full_mock_2.py, full_mock_3.py (correct option first; shuffled with a fixed seed).
Fails if a question already exists in a chapter quiz, another mock or the PYQ data. Prints near-duplicates to look at."""
import difflib, json, pathlib, random, re, sys
from collections import Counter
sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import full_mock_2, full_mock_3
R = pathlib.Path(__file__).resolve().parent.parent / 'src/data'
SETS = {'uksssc-full-mock-2': full_mock_2.Q, 'uksssc-full-mock-3': full_mock_3.Q}
norm = lambda s: re.sub(r'[\s\W]+', '', s)
seen = {}
def walk(o, f):
    if isinstance(o, dict):
        if isinstance(o.get('q'), str): seen[norm(o['q'])] = f
        for v in o.values(): walk(v, f)
    elif isinstance(o, list):
        for v in o: walk(v, f)
for f in [*R.glob('quizzes/*.json'), *R.glob('mock/*.json'), *R.glob('pyq/*.json'), *R.glob('ca-practice/*.json'), R / 'pyq-hindi.json', R / 'pyq-archive.json']:
    if f.stem not in SETS: walk(json.loads(f.read_text()), f.name)
bad = []
for slug, Q in SETS.items():
    c = Counter(r[0] for r in Q); uk = sum(v for k, v in c.items() if k not in ('hindi', 'gs', 'tark'))
    assert len(Q) == 100 and c['hindi'] == 20 and c['gs'] + c['tark'] == 40 and uk == 40, c
    rng, out, last = random.Random(slug), [], []
    for u, q, o, e, h, *st in Q:
        st = st[0] if st else []
        k = norm(q + ''.join(st)) if st else norm(q)
        if k in seen: bad.append(q); print('DUPLICATE', slug[-1], q, '|', seen[k])
        for s, f in seen.items():
            if abs(len(s) - len(k)) < 10:
                m = difflib.SequenceMatcher(None, k, s)
                if m.quick_ratio() > .88 and m.ratio() > .88: print('SIMILAR', slug[-1], q, '|', f)
        seen[k] = slug
        o = o.split('|'); right = o[0]
        assert len(o) == 4 and len(set(o)) == 4 and ';' not in q + e, q
        if h: assert (R.parent / 'pages' / (h.strip('/') + '.astro')).exists() or 'districts/' in h, h
        while True:
            rng.shuffle(o); a = o.index(right)
            if last[-2:] != [a, a]: break
        last.append(a)
        out.append(dict(u=u, q=q, st=st, options=o[:], answer=a, explain=e, href=h))
    (R / f'mock/{slug}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
    print(slug, dict(c), 'answers', dict(sorted(Counter('ABCD'[x] for x in last).items())))
assert not bad, 'replace the duplicates above'
