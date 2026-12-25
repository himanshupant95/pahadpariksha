"""Tone check. Usage: python3 scripts/tone/check.py src/pages/history/x.astro   (compares with the last committed version)
Needs a fresh `npx astro build`. Prints words, names and numbers that were in the old text but not in the new one."""
import re,subprocess,sys,statistics as st
from bs4 import BeautifulSoup
f=sys.argv[1];rev=sys.argv[2] if len(sys.argv)>2 else 'HEAD'
new=open(f).read();old=subprocess.run(['git','show',f'{rev}:{f}'],capture_output=True,text=True).stdout
W=lambda t:set(re.findall(r'[\u0900-\u0963\u0970-\u097f]{2,}|\d[\d,.]*\d|\d|[A-Za-z]{3,}',re.sub(r'<[^>]+>',' ',t[t.find('\n---\n',5):]).replace('\u200d','')))
miss=sorted(W(old)-W(new))
print('NUMBERS LOST:',[m for m in miss if m[0].isdigit()]);print('LATIN LOST:',[m for m in miss if m[0].isascii() and m[0].isalpha()]);print('WORDS LOST (look for names):',' '.join(m for m in miss if not m[0].isascii()))
b=BeautifulSoup(open('dist'+f.replace('src/pages','').replace('.astro','')+'/index.html').read(),'html.parser').find('main')
for x in b(['script','style','svg','nav','details','figure']):x.decompose()
skip={'quiz','faq','samayrekha','pariksha','sources'}
for i in skip:
    e=b.find(id=i)
    if e:e.decompose()
P=[p.get_text(' ',strip=True) for p in b.find_all('p')];S=[x.strip() for p in P for x in re.split('[।?]',p) if len(x.split())>2];L=[len(x.split()) for x in S]
t=' '.join(P);li=sum(len(x.get_text().split()) for x in b.find_all('li'))
print('paragraph sentences',len(L),'median',st.median(L),'| words in p',len(t.split()),'in li',li,'| soch',len(b.select('.box-soch')),'shabd',len(b.select('.box-shabd')))
print('over 26 words:',[x for x in S if len(x.split())>26]);print('semicolons',t.count(';'),'| -en forms',re.findall(r'(?<!\S)(?:देखें|पढ़ें|रखें|करें|सोचें|समझें)',t))
