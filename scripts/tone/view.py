"""Compact view of a chapter for rewriting. Usage: python3 scripts/tone/view.py <page.astro> [first id] [stop id]
Placeholders are numbered exactly as apply.py numbers them. *x* is bold."""
import re,sys
P=sys.argv[1];o=open(P).read();ids=re.findall(r'<section id="([^"]+)"',o);print('SECTIONS',ids,'\nTALLY',len(o))
a=sys.argv[2] if len(sys.argv)>2 else ids[0];b=sys.argv[3] if len(sys.argv)>3 else 'samayrekha'
i=o.index(f'<section id="{a}"');s=o[i:o.index(f'<section id="{b}"')]
cl=lambda t:re.sub(r'[ \t]+',' ',re.sub(r'<(?!a )[^>]+>','',re.sub(r'</?b>','*',t))).strip()
def rep(k,pat,f):
    global s;c=[0]
    def r(m):
        x=f'\n{{{{{k}{c[0]}}}}} '+f(m[0])+'\n';c[0]+=1;return x
    s=re.sub(pat,r,s,flags=re.S)
rep('D',r'<Diagram .*?/>',lambda t:'DIAGRAM '+re.search(r'alt="([^"]*)"',t)[1])
rep('F',r'<Figure .*?/>',lambda t:'FIG '+re.search(r'caption="([^"]*)"',t)[1])
rep('T',r'<table.*?</table>',lambda t:'TABLE\n'+'\n'.join('  | '+' | '.join(cl(c) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>',r,re.S)) for r in re.findall(r'<tr.*?</tr>',t,re.S)))
rep('K',r'<div class="trick">.*?</div>',lambda t:'TRICK '+cl(t))
rep('O',r'<ol class="steps">.*?</ol>',lambda t:'STEPS '+re.sub(r'\n\s*','\n  ',cl(t)))
rep('L',r'<ol class="timeline">.*?</ol>',lambda t:'TIMELINE '+re.sub(r'\n\s*','\n  ',cl(t.replace('</span><span','</span> <span'))))
s=re.sub(r'<section id="([^"]+)"[^>]*>',r'\n@@ \1',s);s=re.sub(r'<h2>',r'## ',s);s=re.sub(r'<h3>',r'### ',s);s=re.sub(r'<li>','- ',s);s=re.sub(r'<div class="(?!talk)([^"]+)"[^>]*>',r'[\1] ',s);s=re.sub(r'<div class="talk">','[talk] ',s)
s=re.sub(r'<span class="tag exam">[^<]*</span>','[EX]',s);print(re.sub(r'\n\s*\n+','\n','\n'.join(cl(l) for l in s.split('\n'))))
