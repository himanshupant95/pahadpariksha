"""For pages without <section id> chapters (gk, computer, hindi).
view <page>            numbers every paragraph and plain list outside tables
apply <page> <txt>     txt lines: 'N: new text' ; 'N:' followed by lines without a number = several paragraphs or '- ' items
Tables, cards, drawings, quizzes and FAQ stay as they are."""
import sys,re,os
sys.path.insert(0,os.path.dirname(__file__))
import page
TT={'exam':'परीक्षा बिंदु','trap':'सावधान','soch':'सोचिए','shabd':'शब्द समझिए'}
def inl(t):
    t=re.sub(r'\*([^*]+)\*',r'<b>\1</b>',t)
    a=lambda m:f'<a href="{m[2]}"'+(' target="_blank" rel="noopener nofollow"' if m[2].startswith('http') else '')+f'>{m[1]}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)]+)\)',a,t)
def leaves(s):
    b0=s.index('---',3)+3
    body=re.sub(r'<(style|script|table|svg)\b.*?</\1>',lambda m:' '*len(m[0]),s[b0:],flags=re.S)
    L=[]
    for m in re.finditer(r'<(h2|h3)\b[^>]*>(.*?)</\1>|<p\b[^>]*>(.*?)</p>|<(ul|ol)>\s*(<li>.*?)</\4>',body,re.S):
        L.append((b0+m.start(),b0+m.end(),m[1] or m[4] or 'p'))
    return L
def view(s):
    for i,(a,b,t) in enumerate(leaves(s)):
        x=s[a:b]
        if t in('h2','h3'):print(('## ' if t=='h2' else '### ')+page.cl(x))
        elif t in('ul','ol'):print(f'[{i}] {t}'+''.join('\n - '+page.cl(y) for y in re.findall(r'<li>(.*?)</li>',x,re.S)))
        else:
            c=re.match(r'<p\b([^>]*)>',x)[1];c=re.search(r'class="([^"]*)"',c)
            print(f'[{i}]'+(f'({c[1]}) ' if c else ' ')+page.cl(x))
def render(t):
    out=[];li=[]
    def fl():
        if li:out.append('<ul>\n'+''.join(f'  <li>{inl(x)}</li>\n' for x in li)+'</ul>');li.clear()
    for l in t.strip().split('\n'):
        l=l.strip()
        if not l:continue
        if l.startswith('- '):li.append(l[2:]);continue
        fl();m=re.match(r'!(\w+)(?:\[(.*?)\])? (.*)',l)
        out.append(f'<div class="box-{m[1]}"><strong>{inl(m[2] or TT[m[1]])}</strong>{inl(m[3])}</div>' if m else f'<p>{inl(l)}</p>')
    fl();return '\n'.join(out)
if __name__=='__main__':
    f=sys.argv[2];s=open(f).read()
    if sys.argv[1]=='view':view(s)
    else:
        L=leaves(s);R={}
        for m in re.finditer(r'^(\d+):(.*?)(?=^\d+:|\Z)',open(sys.argv[3]).read(),re.S|re.M):R[int(m[1])]=m[2]
        for i in sorted(R,reverse=True):
            a,b,t=L[i];assert t not in('h2','h3'),i
            x=set(re.findall(r'<([\w-]+)',s[a:b]))-{'p','b','strong','a','ul','ol','li'}
            if x:print('  tags lost in',i,x)
            new=render(R[i]);o=re.match(r'<p\b[^>]*>',s[a:b])
            if t=='p' and new.count('<p>')==1 and new.startswith('<p>'):new=o[0]+new[3:]
            s=s[:a]+new+s[b:]
        open(f,'w').write(s);print(f,len(R),'blocks')
