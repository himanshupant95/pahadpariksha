"""After a build: compare pages with an old revision. Usage: python3 scripts/tone/verify.py <rev> <page.astro>...
Reports lost links, changed table/figure/section counts, stray markup and broken internal links."""
import re,os,sys,subprocess
R=sys.argv[1];bad=0
for f in sys.argv[2:]:
    old=subprocess.run(['git','show',f'{R}:{f}'],capture_output=True,text=True).stdout;new=open(f).read();n=f[len('src/pages/'):-6]
    L=lambda t:set(re.findall(r'href="([^"{]+)"',t));T=lambda t:{k:t.count(k) for k in('<table','<td','<iframe','<Figure','<GeoMap','<section id','class="trick"','<details','<figure','<MatchSeries','<Atlas')}
    if L(old)-L(new):print(n,'LINKS LOST',L(old)-L(new));bad+=1
    if T(old)!=T(new):print(n,'COUNTS',{k:(v,T(new)[k]) for k,v in T(old).items() if v!=T(new)[k]});bad+=1
    h=f'dist/{n}/index.html'
    if not os.path.exists(h):print('no build',h);continue
    s=open(h).read()
    if '{{' in s or re.search(r'<(p|li)>[^<]*(\*|~|\]\()',s):print(n,'STRAY',re.search(r'\{\{.{20}|<(p|li)>[^<]*(\*|~|\]\().{30}',s)[0][-80:]);bad+=1
    for u in set(re.findall(r'href="(/[^"]*|#[^"]+)"',s)):
        p,_,a=u.partition('#');p=p.split('?')[0]
        t=h if not p else 'dist'+p+('index.html' if p.endswith('/') else '')
        if not os.path.exists(t):print(n,'BROKEN',u);bad+=1
        elif a and t.endswith('html') and f'id="{a}"' not in open(t).read():print(n,'ANCHOR',u);bad+=1
print('problems',bad)
