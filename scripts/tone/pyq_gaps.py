# per chapter: linked questions whose answer text is not in the chapter's own text
import json,glob,re,sys
from bs4 import BeautifulSoup
by={}
for f in sorted(glob.glob('src/data/pyq/*.json')):
    d=json.load(open(f))
    for i,q in enumerate(d['questions']):
        l=(q.get('link') or '').split('#')[0]
        if l: by.setdefault(l,[]).append((d['slug'],i+1,q))
n=lambda t:re.sub(r'[^\u0900-\u097Fa-z0-9]','',t.lower().replace('\u093c','').replace('ँ','ं'))
def text(p):
    b=BeautifulSoup(open('dist'+p+'index.html').read(),'html.parser')
    for x in b.select('script,style,#aayog-ne-pucha,#quiz,nav,header,footer'): x.extract()
    return n((b.find('main') or b).get_text(' '))
def hit(a,t):
    w=[x for x in (n(y) for y in re.split(r'[\s,()/–-]+',a)) if len(x)>2]
    return n(a) in t or (w and sum(x in t for x in w)/len(w)>=.75)
res={}
for p,qs in by.items():
    try:t=text(p)
    except FileNotFoundError: continue
    res[p]=[(s,i,q) for s,i,q in qs if q['a'] is not None and not hit(q['o'][q['a']],t)]
if len(sys.argv)>1:
    for p in sys.argv[1:]:
        print('##',p,len(by[p]))
        for s,i,q in res[p]: print(f"{s}#q{i} | {q['q']} {' '.join(' '.join(x) for x in q.get('st',[]))} => {q['o'][q['a']]} | {q.get('e','')}")
else:
    for p in sorted(res,key=lambda p:-len(res[p])): print(len(res[p]),len(by[p]),p)
