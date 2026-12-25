"""Audit of every built page. Run after `npx astro build`: python3 scripts/tone/site_audit.py"""
import re,os,glob,json,collections,html
D='dist';C=collections.defaultdict(list);T={};DS={};inl=collections.Counter()
P=[p for p in glob.glob(D+'/**/*.html',recursive=True)]
cache={}
def ids(f):
    if f not in cache:cache[f]=set(re.findall(r'\bid="([^"]+)"',open(f,errors='ignore').read()))
    return cache[f]
EN=r'(?:देखें|पढ़ें|पढें|समझें|चुनें|लिखें|याद रखें|याद करें|ध्यान दें|ध्यान रखें|खोलें|दबाएँ|जाँचें|सोचें|खोजें|हल करें|मिलाएँ|दोहराएँ|जानें|लगाएँ|बनाएँ|बताएँ)'
lang=collections.defaultdict(collections.Counter);ex=collections.defaultdict(list)
for f in P:
    s=open(f,errors='ignore').read();u=f[len(D):].replace('index.html','')
    if 'http-equiv="refresh"' in s[:3000]:C['redirect'].append(u);continue
    t=re.search(r'<title>(.*?)</title>',s,re.S);t=html.unescape(t[1]) if t else '';d=re.search(r'<meta name="description" content="([^"]*)"',s);d=html.unescape(d[1]) if d else ''
    noi='noindex' in s[:6000]
    if noi:C['noindex'].append(u)
    if not t:C['no title'].append(u)
    if not d and not noi:C['no description'].append(u)
    if not noi:T.setdefault(t,[]).append(u);DS.setdefault(d,[]).append(u)
    if len(d)>200:C['long description >200'].append((u,len(d)))
    if len(t)>75:C['long title >75'].append((u,len(t)))
    h=len(re.findall(r'<h1\b',s))
    if h!=1:C['h1 count'].append((u,h))
    if '<link rel="canonical"' not in s:C['no canonical'].append(u)
    if 'og:image' not in s:C['no og:image'].append(u)
    for m in re.findall(r'<img\b[^>]*>',s):
        if 'alt=' not in m:C['img no alt'].append(u)
        if not re.search(r'width=',m):C['img no width'].append(u)
        q=re.search(r'\bsrc="(/[^"]+)"',m)
        if q and not os.path.exists(D+q[1].split('?')[0]):C['img missing'].append((u,q[1]))
    i=ids(f);dup=[k for k,v in collections.Counter(re.findall(r'\bid="([^"]+)"',re.sub(r'<svg.*?</svg>','',s,flags=re.S))).items() if v>1]
    if dup:C['duplicate ids'].append((u,dup[:4]))
    for a in set(re.findall(r'href="([^"]+)"',s)):
        a=html.unescape(a)
        if a.startswith('https://pahadpariksha.in'):a=a[24:] or '/'
        if a.startswith('#') and len(a)>1:
            if a[1:] not in i and __import__('urllib.parse').parse.unquote(a[1:]) not in i:C['bad anchor'].append((u,a))
        elif a.startswith('/') and not a.startswith('//'):
            p,_,x=a.partition('#');p=__import__('urllib.parse').parse.unquote(p.split('?')[0]);g=D+p+('index.html' if p.endswith('/') else '')
            if not os.path.exists(g):C['broken link'].append((u,a))
            else:
                if os.path.isdir(g):C['no trailing slash'].append((u,a))
                inl[p]+=1 if p!=u else 0
                if x and g.endswith('.html') and x not in ids(g):C['bad anchor'].append((u,a))
    for j in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>',s,re.S):
        try:json.loads(j)
        except Exception as e:C['bad json-ld'].append((u,str(e)[:50]))
    k=len(s.encode())
    if k>350000:C['html > 350KB'].append((u,k//1000))
    m=re.search(r'<main.*?</main>',s,re.S);b=m[0] if m else s
    b=re.sub(r'<(script|style|svg|button|noscript)\b.*?</\1>',' ',b,flags=re.S)
    b=re.sub(r'</(p|li|h\d|td|th|div|dd|dt|summary|figcaption|option|a|label)>','\n',b);x=html.unescape(re.sub(r'<[^>]+>','',b))
    if re.search(r'undefined|\[object|NaN\b|\{\{|&lt;b&gt;',x):C['stray text'].append((u,re.search(r'.{0,30}(undefined|\[object|NaN\b|\{\{).{0,20}',x)[0] if re.search(r'undefined|\[object|NaN\b|\{\{',x) else ''))
    sec=u.strip('/').split('/')[0] or 'home'
    lang[sec]['pages']+=1
    for n,r in(('semicolon',r'[\u0900-\u097f)] ?;'),('slash',r'[\u0900-\u097f)] / [\u0900-\u097f(]'),('en-form',r'(?<![\u0900-\u097f])'+EN+r'(?=[।:!,→ <(]|$)'),('emdash','—')):
        for m in re.finditer(r'.{0,45}(?:'+r+r').{0,25}',x):lang[sec][n]+=1;ex[(sec,n)].append((u,m[0].strip()))
    if len(x.split())<120 and not noi:C['thin <120 words'].append((u,len(x.split())))
C['duplicate title']=[v for v in T.values() if len(v)>1];C['duplicate description']=[v for k,v in DS.items() if len(v)>1 and k]
C['orphans']=[f[len(D):].replace('index.html','') for f in P if f.endswith('index.html') and not inl[f[len(D):].replace('index.html','')] and f[len(D):].replace('index.html','') not in C['noindex']+C['redirect']]
sm=''.join(open(g).read() for g in glob.glob(D+'/sitemap*.xml'));loc=set(re.findall(r'<loc>https://pahadpariksha.in([^<]*)</loc>',sm))
al={f[len(D):].replace('index.html','') for f in P}
C['in sitemap, not built']=[l for l in loc if l not in al and not l.endswith('.xml')];C['indexable, not in sitemap']=[a for a in al if a not in loc and a not in C['noindex']+C['redirect'] and a!='/404.html']
print(len(P),'pages')
for k,v in C.items():
    if v:print(f'## {k}: {len(v)}',v[:8])
print('\nLANGUAGE');[print(k,dict(v)) for k,v in sorted(lang.items())]
json.dump({f'{a}|{b}':v for (a,b),v in ex.items()},open('/tmp/ex.json','w'),ensure_ascii=False)
