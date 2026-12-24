#!/usr/bin/env python3
"""One spelling per word in the site's own text. Rule (24 Dec 2026): ज़, फ़, ख़ keep the dot (ज़िला, फ़सल, ख़र्च), क and ग go without it
(कानून, गलत, मुगल). Run after adding pages: python3 scripts/hindi-spelling.py (--check only lists).
Skips news, notices, digests (published wording) and the Hindi chapters and quizzes, which teach these letters."""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP = re.compile(r'src/(pages/hindi/|data/(quizzes/hindi-|digest|news|notices|manual-notices|notice-overrides|recruitments|adverts|national-ca|contest|live-quiz|channel-state|announcement|hindi\.ts|samas-suchi))|hindi-spelling')
D = '[\u0900-\u0963\u0970-\u097f]'
N = '\u093c'
# prefixes: any ending is allowed; whole words are listed with $
STEMS = '''जिला ज़िला|जिले$ ज़िले|जिलों$ ज़िलों|जिलेवार ज़िलेवार|मंजूर मंज़ूर|मुफ्त मुफ़्त|फरवरी फ़रवरी|जरूर ज़रूर|नजर ज़NA|खुद$ ख़ुद|खत्म ख़त्म|रोजगार रोज़गार|स्वरोजगार स्वरोज़गार|खर्च ख़र्च|रोज$ रोज़|रोजाना रोज़ाना
जोन$ ज़ोन|अंग्रेज अंग्रेज़|फसल फ़सल|अखबार अख़बार|फैसल फ़ैसल|मजबूत मज़बूत|कमजोर कमज़ोर|सॉफ्टवेयर सॉफ़्टवेयर|फिल्म फ़िल्म|राइफल राइफ़ल|खाली$ ख़ाली|खरीद ख़रीद|हजार हज़ार|तारीख तारीख़|सफेद सफ़ेद|लेफ्टिनेंट लेफ़्टिनेंट
फॉरेस्ट फ़ॉरेस्ट|ऑफ$ ऑफ़|ज्यादा ज़्यादा|जमीन ज़मीन|बर्फ बर्फ़|मजदूर मज़दूर|फतेह फ़तेह|फंड फ़ंड|डिफेंस डिफ़ेंस|मुजफ्फरनगर मुज़फ़्फ़रनगर|फ्रांस फ़्रांस|खिताब ख़िताब|बायोस्फीयर बायोस्फ़ीयर|विजन$ विज़न|फीट$ फ़ीट|चीफ$ चीफ़
फायर फ़ायर|ट्रॉफी ट्रॉफ़ी|सफाई सफ़ाई|फाउंडेशन फ़ाउंडेशन|फुटबॉल फ़ुटबॉल|फुट$ फ़ुट|सब्जी सब्ज़ी|सब्जिय सब्ज़िय|फिजिकल फ़िज़िकल|डिजाइन डिज़ाइन|सिफारिश सिफ़ारिश|कागज कागज़|गजेटियर गज़ेटियर|लाइफटाइम लाइफ़टाइम|रैमजे रैमज़े|रैम्से रैमज़े'''
RULES = []
for x in re.split(r'[|\n]', STEMS):
    a, b = x.split()
    if 'NA' in b: a, b = 'नजर', 'नज़र'
    whole = a.endswith('$'); a = a.rstrip('$')
    RULES.append((re.compile(f'(?<!{D}){a}(?!{N}){"(?!" + D + ")" if whole else ""}'), b.replace('ज़', 'ज' + N).replace('फ़', 'फ' + N).replace('ख़', 'ख' + N)))
def fix(s):
    s = re.sub('क' + N + '|\u0958', 'क', s); s = re.sub('ग' + N + '|\u095a', 'ग', s)
    for r, b in RULES: s = r.sub(b, s)
    return s.replace('संगौली', 'सुगौली')
def main():
    n = 0
    for p in sorted([*ROOT.glob('src/**/*'), *ROOT.glob('scripts/*mock*.py'), *ROOT.glob('scripts/si2025*.py'), *ROOT.glob('scripts/pyq-*.py')]):
        rel = p.relative_to(ROOT).as_posix()
        if p.suffix not in ('.astro', '.ts', '.json', '.py') or SKIP.search(rel): continue
        s = p.read_text(); t = fix(s)
        if t != s:
            n += 1
            if '--check' in sys.argv: print(rel)
            else: p.write_text(t)
    print(n, 'files', 'to change' if '--check' in sys.argv else 'changed')
if __name__ == '__main__': main()
