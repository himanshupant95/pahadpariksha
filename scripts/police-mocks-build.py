"""Builds police mocks 2 and 3 (constable, SI) from the site's own verified chapter quizzes, like exam-mocks-build.py.
Skips every question already used in any other file of src/data/mock, and near-copies of them.
Run once (2 Jan 2027). Re-running changes published sets, so only do it to add sets."""
import json, random, pathlib
from collections import Counter
HERE = pathlib.Path(__file__).resolve()
# same question bank, filters and take() as the first set of mocks
exec((HERE.parent / 'exam-mocks-build.py').read_text().split('\nSETS = {')[0].replace('Path(__file__)', f'Path({str(HERE)!r})')
     .replace("'polity-special-laws']", "'polity-special-laws', 'polity-elections-parties', 'polity-centre-state-relations']")
     .replace("freedom statehood'.split()]", "freedom statehood since-2000'.split()]"))
SETS = {
 'uttarakhand-constable-mock-2': dict(itihas=7, bhugol=8, jile=8, sanskriti=7, rajvyavastha=5, arth=5, hindi=20),
 'uttarakhand-si-mock-2': dict(itihas=10, bhugol=10, jile=8, sanskriti=8, rajvyavastha=13, arth=11),
 'uttarakhand-constable-mock-3': dict(itihas=7, bhugol=7, jile=10, sanskriti=5, rajvyavastha=6, arth=5, hindi=20),
 'uttarakhand-si-mock-3': dict(itihas=9, bhugol=8, jile=11, sanskriti=5, rajvyavastha=15, arth=12),
}
# hand-checked and left out: needs a picture, goes stale, or two options could be argued
SKIP = ['वन पंचायत के नियम सबसे पहले कब बने', 'वन पंचायतें पहली बार किस वर्ष के नियमों से',   # third copy of one fact (1931)
        'बछेंद्री पाल', 'ISFR 2023 में प्रतिशत के हिसाब', 'डोटी की अधीनता',                      # same fact as police mock 1
        'मदरसा शिक्षा बोर्ड की जगह']                                                          # gives away another question
old = [x['q'] for p in (ROOT / 'src/data/mock').glob('*.json') if p.stem not in SETS for x in json.loads(p.read_text())]
oldn = {norm(q) for q in old}
for f, pool in bank.items():
    bank[f] = [x for x in pool if norm(x['q']) not in oldn and not any(s in x['q'] for s in SKIP)]
done = []
for slug, mix in SETS.items():
    used, qs, take.qs = set(), [], list(done)
    for s, n in mix.items(): qs += take(s, n, used)
    done += [x['q'] for x in qs]
    for seed in range(5000):
        r = random.Random(f'{slug}{seed}'); out = []
        for x in qs:
            x = dict(x, options=list(x['options']))
            if not any(ORDERED.search(o) for o in x['options']):
                p = list(range(4)); r.shuffle(p); x['options'] = [x['options'][i] for i in p]; x['answer'] = p.index(x['answer'])
            out.append(x)
        c = Counter(x['answer'] for x in out)
        if max(c.values()) - min(c.get(i, 0) for i in range(4)) <= 4: break
    for x in out: x.pop('f')
    (ROOT / f'src/data/mock/{slug}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(slug, len(out), dict(c))
