"""Rewrite any chapter page block by block.
View:  python3 scripts/tone/page.py view <page.astro>            numbered blocks, tables and drawings shortened
Apply: python3 scripts/tone/page.py apply <page.astro> <new.txt>
new.txt uses the line format of district.py ("# id", "## ", "### ", "- ", "!trap", "+ ", *bold*, [text](url)).
A line {{12}} keeps block 12 exactly as it is ({{3 4 5}} keeps several). A section not named in new.txt is left alone."""
import re,sys,os,datetime
VOID={'img','br','hr','input','path','meta','link','source','circle','rect','line'}
def tag(s,i):
    """end index of the tag starting at s[i]=='<'"""
    q=None;d=0;j=i+1
    while True:
        c=s[j]
        if q:
            if c==q:q=None
        elif d==0 and c in '"\'':q=c
        elif c=='{':d+=1
        elif c=='}':d-=1
        elif c=='>' and d==0:return j+1
        j+=1
def block(s,i):
    """end of the block that starts at i (element, component or {expression})"""
    if s.startswith('<!--',i):return s.index('-->',i)+3
    if s[i]=='{':
        d=0;j=i
        while True:
            if s[j]=='{':d+=1
            if s[j]=='}':
                d-=1
                if d==0:return j+1
            j+=1
    if s[i]!='<':
        m=re.compile(r'[<{]').search(s,i);return m.start() if m else len(s)
    d=0;j=i
    while True:
        e=tag(s,j);t=s[j:e];n=re.match(r'</?([\w-]*)',t)[1]
        if t.startswith('</'):d-=1
        elif not(t.endswith('/>') or n in VOID):d+=1
        if d==0:return e
        j=s.index('<',e)
def parse(o):
    out=[];n=0
    for m in re.finditer(r'<section id="([^"]+)"[^>]*>',o):
        if m[1]=='quiz' or (out and m.start()<out[-1]['end']):continue
        i=m.end();B=[]
        while True:
            while s_ws(o[i]):i+=1
            if o.startswith('</section>',i):break
            e=block(o,i);B.append((n,o[i:e].rstrip()));n+=1;i=e
        out.append({'id':m[1],'open':m[0],'start':m.start(),'end':i+len('</section>'),'blocks':B})
    return out
s_ws=lambda c:c in ' \t\r\n'
def cl(t):
    t=re.sub(r'</?(b|strong)>','*',t);t=re.sub(r'<a href="([^"]+)"[^>]*>(.*?)</a>',r'[\2](\1)',t,flags=re.S)
    return re.sub(r'\s+',' ',re.sub(r'<[^>]+>','',t)).strip()
def kind(b):
    m=re.match(r'<([\w-]+)(?:[^>]*?class="([^"]*)")?',b)
    return (m[1],m[2] or '') if m else ('{}','')
PROSE=lambda b:kind(b) in(('p',''),('ul',''),('div','talk'),('h2',''),('h3',''))
def view(P):
    for S in parse(open(P).read()):
        print(f"\n# {S['id']}")
        for n,b in S['blocks']:
            t,c=kind(b)
            if t=='h2':print('## '+cl(b))
            elif t=='h3':print('### '+cl(b))
            elif t=='ul' and not c:print(f'[{n}]'+''.join('\n - '+cl(x) for x in re.findall(r'<li>(.*?)</li>',b,re.S)))
            elif PROSE(b):print(f'[{n}] '+cl(re.sub('</p>',' ¶ ',b)))
            elif 'box-' in c:print(f'[{n}] <{c}> '+cl(b.replace('<li>',' + ')))
            elif '<table' in b:
                R=re.findall(r'<tr.*?</tr>',b,re.S);C=[[cl(x) for x in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',r,re.S)] for r in R]
                print(f'[{n}] TABLE '+' | '.join(C[0] if C else [])+' :: '+'; '.join(r[0][:40] for r in C[1:] if r))
            elif t=='ol' or c.startswith('trick') or t=='p':print(f'[{n}] {t}.{c} '+cl(b)[:700])
            else:
                a=re.findall(r'(?:alt|caption|title)="([^"]*)"',b);print(f'[{n}] KEEP {t}.{c} '+(' / '.join(a) or cl(b))[:260])
def conv(o,x,secs):
    import importlib.util as u
    src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'district.py')).read().split('A,B=open(N)')[0].replace('P,N=sys.argv[1:3];src=open(P).read()','')
    G={'src':o};exec(src,G);allb={n:b for S in secs for n,b in S['blocks']};used=set()
    def ins(m):
        r=[]
        for k in m[1].split():used.add(int(k));r.append('  '+allb[int(k)])
        return '\n'.join(r)
    parts=re.split(r'(?m)^# (?=\S)',x)[1:];new={}
    for p in parts:
        i=p.split('\n',1)[0].strip();new[i]=re.sub(r'(?m)^ *\{\{([\d ]+)\}\}',ins,G['conv']('# '+p))
    for S in secs:
        if S['id'] in new:
            miss=[f'{n}:{kind(b)[0]}.{kind(b)[1]}' for n,b in S['blocks'] if n not in used and not PROSE(b)]
            if miss:print('REPLACED OR LOST in',S['id'],miss)
    assert set(new)<={S['id'] for S in secs},set(new)-{S['id'] for S in secs}
    for S in reversed(secs):
        if S['id'] in new:o=o[:S['start']]+new[S['id']]+o[S['end']:]
    return o
FIX=[(r'समझ लें','समझ लीजिए'),(r'अध्याय पढ़ें','अध्याय पढ़िए'),(r'ज़रूर देखें','ज़रूर देखिए'),(r'से समझें','से समझिए'),(r'ही मानें','ही मानिए'),(r'ध्यान दें',r'ध्यान दीजिए'),(r'याद रखें','याद रखिए'),(r'लिखें','लिखिए'),(r'चुनें','चुनिए'),(r'न मिलाएँ','न मिलाइए'),(r'उत्तर दें','उत्तर दीजिए'),(r'ध्यान रखें','ध्यान रखिए'),(r'न समझें','न समझिए'),(r'(?<=[ (])देखें(?=[।:)] |[।)]|\s*<a)','देखिए'),(r'न जोड़ें','न जोड़िए')]
if __name__=='__main__':
    P=sys.argv[2];o=open(P).read()
    if sys.argv[1]=='view':view(P)
    else:
        # with no text file only the wording fixes are applied
        n=conv(o,open(sys.argv[3]).read(),parse(o)) if len(sys.argv)>3 else o;a=n.index('<section id=')
        h,b=n[:a],n[a:]
        for x,y in FIX:b=re.sub(x,y,b)
        h=re.sub(r'updated="[\d-]+"',f'updated="{datetime.date.today()}"',h,count=1)
        open(P,'w').write(h+b)
