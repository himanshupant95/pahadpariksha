"""Build Lower PCS mocks 3 to 6 from the site's own verified question bank.

Run from repo root: python3 scripts/mock-lpcs-3to6-build.py
Source: chapter quizzes (src/data/quizzes/*.json) and monthly CA practice sets
(src/data/ca-practice/*.json). Every question already has a sourced explanation
on its chapter page. Questions that overlap mocks 1 and 2 (or each other) are
skipped, so the four new mocks never repeat a question.
"""
import json, glob, os, re, random
from collections import Counter

QUOTA = {5: 8, 6: 12, 7: 8, 8: 14, 9: 12, 10: 6}
UNIT_OF = {
    'history-': 6,
    'sanskriti-': 7, 'uttarakhand-vibhutiyan': 7, 'uttarakhand-shiksha': 7,
    'geo-location': 8, 'geo-himalaya': 8, 'geo-physiography': 8, 'geo-rivers': 8, 'geo-glaciers': 8,
    'geo-climate': 8, 'geo-soils-vegetation': 8, 'geo-biodiversity': 8, 'geo-population': 8,
    'geo-disasters': 8, 'districts-rivers': 8, 'tulnatmak-talikayen': 8,
    'polity-': 9, 'pratham-sansthan-niti': 9,
    'arthvyavastha': 10, 'geo-agriculture': 10, 'geo-resources': 10, 'pariyojanayen': 10, 'uttarakhand-yojanayen': 10,
    'varsh-2025-26': 5,
}
DISTRICTS = {'almora', 'bageshwar', 'chamoli', 'champawat', 'dehradun', 'haridwar', 'nainital', 'pauri-garhwal',
             'pithoragarh', 'rudraprayag', 'tehri-garhwal', 'udham-singh-nagar', 'uttarkashi'}
# Questions that only make sense on their own chapter page
BAD = re.compile(r'इस पेज|इस अध्याय|इस लेख|ऊपर दी|ऊपर की|तालिका में|ऊपर बताए|नीचे दी')
FIXED = re.compile(r'दोनों|सभी|उपर्युक्त|उपरोक्त|इनमें से कोई|केवल|कोई नहीं|^\d[\d ,]*$')

src = open('src/data/quiz-index.ts').read()
URL = dict(re.findall(r"'?([\w-]+)'?: '(/[^']+)#quiz'", src))

def unit_of(stem):
    if stem in DISTRICTS: return None  # district quizzes mix history, culture and geography, so unit labels would mislead
    for k, u in UNIT_OF.items():
        if stem == k or (k.endswith('-') and stem.startswith(k)): return u
    return None

pool = []
for f in sorted(glob.glob('src/data/quizzes/*.json')):
    stem = os.path.basename(f)[:-5]
    u = unit_of(stem)
    if not u: continue
    href = URL.get(stem, '/quiz/')
    for q in json.load(open(f)):
        pool.append(dict(u=u, q=q['q'], options=q['options'], answer=q['answer'], explain=q['explain'], href=href, src=stem))
for f in sorted(glob.glob('src/data/ca-practice/*.json')):
    d = json.load(open(f))
    for q in d['questions']:
        if q.get('st'): continue
        pool.append(dict(u=5, q=q['q'], options=q['options'], answer=q['answer'], explain=q['explain'],
                         href=f"/current-affairs/month/{d['month']}/", src='ca-' + d['month']))

STOP = set('का की के है हैं में से कौन किस किसे किसने क्या कितना कितनी कितने कब कहाँ को ने और या पर एक यह वह था थी थे हुआ हुई गया गई सही कथन निम्न निम्नलिखित इनमें उत्तराखंड राज्य ज़िले ज़िले लिए तक भी नहीं किया कीजिए विचार चुनिए अनुसार बारे लगभग'.split())
def toks(s): return {t for t in re.findall(r'[ऀ-ॿ\w.,₹]+', s) if t not in STOP and len(t) > 1}
def key(x): return toks(x['q'] + ' ' + x['options'][x['answer']])
def clash(a, b, same_mock, strict=True):
    # same topic = big share of the smaller question's content words (question + correct answer)
    ta, tb = key(a), key(b)
    shared = ta & tb
    j = len(shared) / max(1, min(len(ta), len(tb)))
    rare = [t for t in shared if DF.get(t, 0) <= (25 if same_mock else 4) and not t.isdigit() and len(t) >= 3]
    return j > (0.34 if same_mock else 0.5) or (strict and len(rare) >= (1 if same_mock else 2))

used = []
for n in (1, 2):
    for q in json.load(open(f'src/data/mock/lpcs-mock-{n}.json')):
        used.append(q)

DF = Counter(t for p in pool for t in key(p))
ok = [p for p in pool if not BAD.search(p['q'] + ' ' + p['explain']) and len(p['options']) == 4
      and all(len(o) < 120 for o in p['options'])]
random.seed(36)
random.shuffle(ok)
print('pool', len(pool), 'usable', len(ok), Counter(p['u'] for p in ok))

for n in (3, 4, 5, 6):
    picked = []
    for u, k in QUOTA.items():
        srcs = Counter()
        for strict in (True, False):  # strict topic check first, then fill any gap with the looser one
            for p in ok:
                if sum(1 for x in picked if x['u'] == u) >= k: break
                if p['u'] != u or p.get('taken'): continue
                if srcs[p['src']] >= (3 if u in (5, 7, 10) else 2): continue  # spread across chapters and months
                if any(clash(p, x, False, strict) for x in used) or any(clash(p, x, True, strict) for x in picked): continue
                p['taken'] = True; srcs[p['src']] += 1; picked.append(p)
        got = sum(1 for x in picked if x['u'] == u)
        assert got == k, (n, u, got)
    rnd = random.Random(2026 + n)
    for x in picked:
        if any(FIXED.search(o) for o in x['options']): continue
        perm = list(range(4)); rnd.shuffle(perm)
        x['options'] = [x['options'][i] for i in perm]; x['answer'] = perm.index(x['answer'])
    order = sorted(range(len(picked)), key=lambda i: (i * 37) % len(picked))
    out = [dict(u=picked[i]['u'], q=picked[i]['q'], st=[], options=picked[i]['options'], answer=picked[i]['answer'],
                explain=picked[i]['explain'], href=picked[i]['href']) for i in order]
    json.dump(out, open(f'src/data/mock/lpcs-mock-{n}.json', 'w'), ensure_ascii=False, indent=1)
    used += out
    print(n, len(out), Counter(x['u'] for x in out), 'answers', sorted(Counter(x['answer'] for x in out).items()),
          'srcs', len({p['src'] for p in picked}))
