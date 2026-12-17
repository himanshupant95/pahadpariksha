"""Builds exam mocks and GK mocks from the site's own verified chapter quizzes (src/data/quizzes).
No question repeats across these sets. Output: src/data/mock/<slug>.json. Re-run only when adding sets (published sets would change)."""
import json, random, re, pathlib
from collections import Counter
ROOT = pathlib.Path(__file__).resolve().parent.parent
Z = ROOT / 'src/data/quizzes'
urls = dict(re.findall(r"'?([\w-]+)'?: '(/[^']+?)#quiz'", (ROOT / 'src/data/quiz-index.ts').read_text()))
SEC = {
 'itihas': [f'history-{x}' for x in 'prehistoric ancient katyuri chand parmar gorkha british freedom statehood'.split()],
 'bhugol': [f'geo-{x}' for x in 'location himalaya physiography rivers glaciers climate soils-vegetation biodiversity population agriculture resources disasters'.split()],
 'jile': 'dehradun haridwar tehri-garhwal pauri-garhwal uttarkashi chamoli rudraprayag nainital almora pithoragarh bageshwar champawat udham-singh-nagar'.split(),
 'sanskriti': ['sanskriti-janjatiyan', 'sanskriti-bhag-2', 'uttarakhand-boliyan', 'uttarakhand-vibhutiyan'],
 'rajvyavastha': ['polity-hub', 'polity-state-formation', 'polity-governor', 'polity-cm-council', 'polity-legislative-assembly', 'polity-legislative-process', 'polity-judiciary', 'polity-panchayati-raj', 'polity-urban-local-bodies', 'polity-constitutional-bodies', 'polity-administrative-structure', 'polity-land-revenue', 'polity-special-laws'],
 'arth': ['arthvyavastha', 'uttarakhand-yojanayen', 'budget-2026-27', 'arthik-sarvekshan-2025-26', 'pariyojanayen', 'uttarakhand-shiksha', 'varsh-2025-26', 'pratham-sansthan-niti', 'van-report-2023'],
 'hindi': ['hindi-sandhi', 'hindi-samas', 'hindi-vartani', 'hindi-muhavare', 'hindi-shabd-bhandar', 'hindi-shabd-sanrachna', 'hindi-varn-vichar', 'hindi-vakya-parichay', 'hindi-patra-lekhan'],
}
DROP = ['2024-25 में उत्तराखंड का GSDP लगभग']   # year label differs from the survey chapter
ORDERED = re.compile(r'केवल|दोनों|उपर्युक्त|उपरोक्त|इनमें से|सभी|न 1')
LETTER = re.compile(r'विकल्प\s*[A-Dकखगघ1-4]\b')
CONTEXT = re.compile(r'^(?:सर्वेक्षण|रिपोर्ट|बजट) में|इस पेज|इस अध्याय|ऊपर दिए|इस क्विज़')   # needs its chapter for context
STOP = set('में से की का के को कौन सा सी किस है हैं था थी थे और या पर ने कब क्या उत्तराखंड कितने कितनी गया गई हुआ हुई किया कौन-सा कौन-सी जाता जाती'.split())
words = lambda s: {w for w in re.findall(r'[^\s,।?():\'"]+', s) if w not in STOP}
def close(a, b):
    a, b = words(a), words(b); return len(a & b) / max(1, min(len(a), len(b))) >= 0.5
norm = lambda s: re.sub(r'\W+', '', s)
bank, seen = {}, set()
for s, files in SEC.items():
    for f in files:
        d = json.loads((Z / f'{f}.json').read_text()); d = d if isinstance(d, list) else d['questions']
        pool = []
        for x in d:
            if any(t in x['q'] for t in DROP) or LETTER.search(x['explain']) or CONTEXT.search(x['q']) or len(x['q']) > 330: continue
            x['q'] = re.sub(r'^सर्वेक्षण के अनुसार', 'आर्थिक सर्वेक्षण 2025-26 के अनुसार', x['q'])
            k = norm(x['q'])
            if k in seen: continue
            seen.add(k); pool.append(dict(u=s, f=f, q=x['q'], st=[], options=list(x['options']), answer=x['answer'], explain=re.sub(r'^\((?:आसान|मध्यम|कठिन)[^)]*\)\s*', '', x['explain']), href=urls[f]))
        random.Random(f).shuffle(pool); bank[f] = pool

def take(sec, n, used_ans):
    out, files, i = [], SEC[sec], 0
    start = take.rot.get(sec, 0)
    while len(out) < n:
        f = files[(start + i) % len(files)]; i += 1
        assert i < 400, (sec, n)
        for j, x in enumerate(bank[f]):
            a = norm(x['options'][x['answer']])
            if len(a) > 3 and a in used_ans: continue   # two questions with the same answer give each other away
            if any(close(x['q'], y) for y in take.qs): continue
            take.qs.append(x['q']); used_ans.add(a); out.append(bank[f].pop(j)); break
    take.rot[sec] = start + i
    return out
take.rot = {}

SETS = {
 'uksssc-snatak-mock-1': dict(itihas=7, bhugol=7, jile=5, sanskriti=7, rajvyavastha=7, arth=7, hindi=20),
 'uttarakhand-constable-mock-1': dict(itihas=7, bhugol=8, jile=8, sanskriti=7, rajvyavastha=5, arth=5, hindi=20),
 'uttarakhand-si-mock-1': dict(itihas=10, bhugol=10, jile=8, sanskriti=9, rajvyavastha=12, arth=11),
 'uttarakhand-gk-1': dict(itihas=9, bhugol=9, jile=9, sanskriti=8, rajvyavastha=8, arth=7),
 'uttarakhand-gk-2': dict(itihas=9, bhugol=9, jile=9, sanskriti=8, rajvyavastha=8, arth=7),
 'uttarakhand-gk-3': dict(itihas=9, bhugol=9, jile=9, sanskriti=8, rajvyavastha=8, arth=7),
}
for slug, mix in SETS.items():
    used, qs, take.qs = set(), [], []
    for s, n in mix.items(): qs += take(s, n, used)
    for seed in range(5000):
        r = random.Random(f'{slug}{seed}'); out = []
        for x in qs:
            x = dict(x, options=list(x['options'])); 
            if not any(ORDERED.search(o) for o in x['options']):
                p = list(range(4)); r.shuffle(p); x['options'] = [x['options'][i] for i in p]; x['answer'] = p.index(x['answer'])
            out.append(x)
        c = Counter(x['answer'] for x in out)
        if max(c.values()) - min(c.get(i, 0) for i in range(4)) <= 4: break
    for x in out: x.pop('f')
    (ROOT / f'src/data/mock/{slug}.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(slug, len(out), dict(c))
