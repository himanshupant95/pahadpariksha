#!/usr/bin/env python3
"""Real Uttarakhand Police SI / Platoon Commander paper -> PYQ page, two timed tests and the Hindi PYQ bank.
UKPSC, exam 2024, held 12 Jan 2025 in one 3-hour sitting: 300 questions (Hindi 100, GS 75, maths 75, reasoning 50).
Key: Amended Answer Key of 28 Feb 2025, series D. It deletes 4 questions (117, 122, 157, 160).
The marks list of 29 Aug 2025 shows 5 discarded questions, but no later key names the fifth.
Question wording is simplified, explanations are ours. National GS, maths and reasoning appear only in the timed tests.
Left out: the 4 deleted questions and 7 figure questions. Text checked against the commission's question paper PDF
(public/uploads/oldquestionpaper/1104826789.pdf, series A). Questions: si2025_part1.py and si2025_part2.py."""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from si2025_part1 import HINDI, GK
from si2025_part2 import MATHS, TARK
R = pathlib.Path(__file__).resolve().parent.parent / 'src/data'
KEY = ''.join('''ABBCDCBABCCBDBCCAABBADDADBDADAAADBCDBBDAACDBBDCBAD
CDABDCDDCCCBCBACCDCACBBADCBDCDCCCAACDCADBBCBACCAAD
BCDDDBDACCBCACBB#DAAB#CBACADBACAADDDBADDBBCCCBBBCA
ABCCAB#BB#CAACBDBCCABCBAACBADBACBCDADADBCBDACBAABA
CBAADCDBCDBBDABCBBCABDABABDABDBACACCCADCDBACDCBDDB
CDBBCADBABDBDADADBDAABACDCBCCBDCCABBCDBCABDACBABDD'''.split())
FIGURES = {269, 271, 273, 276, 277, 278, 291}
SLUG = 'uttarakhand-si-2025'
KEYURL = 'https://psc.uk.gov.in/public/uploads/answerkey/364260835.pdf'
META = dict(slug=SLUG, order=5.5, by='UKPSC', title='उत्तराखंड पुलिस उप निरीक्षक (नागरिक पुलिस, अभिसूचना) और प्लाटून कमांडर (PAC, IRB) परीक्षा 2024, लिखित परीक्षा जनवरी 2025', short='UKPSC पुलिस SI 2025',
  paper='सामान्य हिंदी, सामान्य ज्ञान, गणित और तर्कशक्ति (300 प्रश्न, 3 घंटे)', examDate='12 जनवरी 2025', code='GKM', series='D',
  keyType='संशोधित उत्तर कुंजी (Amended Answer Key)', keyDate='28 फ़रवरी 2025', keyUrl=KEYURL)
UNIT = {'इतिहास': 'itihas', 'भूगोल': 'bhugol', 'पर्यावरण': 'bhugol', 'जनगणना': 'bhugol', 'कृषि': 'bhugol', 'राजव्यवस्था': 'rajvyavastha', 'संस्कृति': 'sanskriti', 'पुरस्कार': 'sanskriti',
        'योजना': 'arth', 'अर्थव्यवस्था': 'arth', 'उद्योग': 'arth', 'सूचकांक': 'arth', 'करेंट अफेयर्स': 'arth'}
flat = lambda rows, t: [(r[0], t, *r[1:4], '', *r[4:]) for r in rows]
parts = {'uttarakhand-si-2025-paper-1': HINDI + GK, 'uttarakhand-si-2025-paper-2': flat(MATHS, 'ganit') + flat(TARK, 'tark')}
assert len(KEY) == 300
want = [n for n in range(1, 301) if KEY[n - 1] != '#' and n not in FIGURES]
got = [r[0] for rows in parts.values() for r in rows]
assert got == want, sorted(set(want) ^ set(got))
hp = R / 'pyq-hindi.json'
bank = json.loads(hp.read_text())
bank['questions'] = [q for q in bank['questions'] if q['src'] != SLUG]
uk = []
for slug, rows in parts.items():
    mock = []
    for r in rows:
        n, t, q, o, e = r[:5]
        link = r[5] if len(r) > 5 else ''
        st = list(r[6]) if len(r) > 6 else []
        o = o.split('|')
        assert len(o) == 4 and len(set(o)) == 4 and e and ';' not in q + e, n
        a = 'ABCD'.index(KEY[n - 1])
        kind = t.split(':')
        if kind[0] == 'hindi':
            unit, href = 'hindi', f'/hindi/{kind[1]}/' if kind[1] != 'sahitya' else ''
            bank['questions'].append(dict(src=SLUG, n=n, ch=kind[1], t=kind[2], q=q, o=o, a=a, e=e))
        elif t in ('gs', 'ganit', 'tark'): unit, href = t, link
        else:
            unit, href = UNIT[t], link
            uk.append(dict(n=n, t=t, q=q, o=o, a=a, e=e, **({'link': link} if link else {})))
        mock.append(dict(u=unit, n=n, q=q, st=st, options=o, answer=a, explain=e, href=href))
    (R / f'mock/{slug}.json').write_text(json.dumps(mock, ensure_ascii=False, indent=1) + '\n')
    print(slug, len(mock), {u: sum(x['u'] == u for x in mock) for u in dict.fromkeys(x['u'] for x in mock)})
(R / f'pyq/{SLUG}.json').write_text(json.dumps({**META, 'questions': uk}, ensure_ascii=False, indent=1) + '\n')
bank['sources'][SLUG] = dict(short='पुलिस SI 2025 (परीक्षा 12 जनवरी 2025)', by='UKPSC', date='2025-01-12', key='आयोग की संशोधित उत्तर कुंजी', keyUrl=KEYURL, href=f'/pyq/{SLUG}/')
hp.write_text(json.dumps(bank, ensure_ascii=False, indent=1) + '\n')
print('Uttarakhand', len(uk), '| Hindi', len(HINDI))
