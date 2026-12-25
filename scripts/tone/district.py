"""Compact text to district page body. Usage: python3 scripts/tone/district.py <page.astro> <new.txt>
new.txt: part 1 (naam up to samayrekha), a line =====, part 2 (bhugol up to pariksha). Placeholder numbers restart in part 2, as in view.py.
Lines: "# id" section, "## " h2, "### " h3, "- " list item, "!trap text" box (exam trap myth hist soch shabd, optional [title]), "+ item" list inside the box above, *bold*, [text](url), other lines are paragraphs."""
import re,sys,subprocess,os,tempfile
P,N=sys.argv[1:3];src=open(P).read()
TT={'exam':'परीक्षा बिंदु','trap':'सावधान','myth':'मत-भेद','hist':'इतिहास'}
def inl(t):
    t=re.sub(r'\*([^*]+)\*',r'<b>\1</b>',t)
    def a(m): return f'<a href="{m[2]}"'+(' target="_blank" rel="noopener nofollow"' if m[2].startswith('http') else '')+f'>{m[1]}</a>'
    t=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',a,t)
    return re.sub(r'~([^~]+)~',r'<small class="muted">\1</small>',t)
def conv(x):
    o=[];ul=box=bul=sec=False
    def close(b=True):
        nonlocal ul,box,bul
        if ul:o.append('  </ul>');ul=False
        if b and box:
            if bul:o.append('    </ul>');bul=False
            o[-1]+='</div>' if not o[-1].endswith('</ul>') else '\n  </div>';box=False
    for l in x.split('\n'):
        l=l.strip()
        if not l:continue
        if l.startswith('+ '):
            assert box,l
            if not bul:o.append('    <ul>');bul=True
            o.append(f'      <li>{inl(l[2:])}</li>');continue
        if l.startswith('- '):
            close() if not ul else None
            if not ul:o.append('  <ul>');ul=True
            o.append(f'    <li>{inl(l[2:])}</li>');continue
        close()
        if l.startswith('# '):
            if sec:o.append('</section>\n')
            sec=True;m=re.search(rf'<section id="{l[2:]}"[^>]*>',src);o.append(m[0])
        elif l.startswith('### '):o.append(f'\n  <h3>{inl(l[4:])}</h3>')
        elif l.startswith('## '):o.append(f'  <h2>{inl(l[3:])}</h2>')
        elif l.startswith('!'):
            m=re.match(r'!(\w+)(?:\[([^\]]*)\])?\s*(.*)',l);k=m[1]
            h={'soch':'<strong>सोचिए</strong>','shabd':'<strong>शब्द समझिए</strong>'}.get(k) or f'<strong><span class="tag {k}">{m[2] or TT[k]}</span></strong>'
            o.append(f'  <div class="box-{k}">{h}{inl(m[3])}');box=True
        elif l.startswith('{{'):o.append('  '+l)
        else:o.append(f'  <p>{inl(l)}</p>')
    close();o.append('</section>');return '\n'.join(o)
A,B=open(N).read().split('\n=====\n')
ids=re.findall(r'<section id="([^"]+)"',src);new=re.findall(r'^# (\S+)',A+'\n'+B,re.M)
want=[i for i in ids[:ids.index('pariksha')] if i!='samayrekha'];assert new==want,(new,want)
for t,a,b in((A,ids[0],'samayrekha'),(B,ids[ids.index('samayrekha')+1],'pariksha')):
    f=tempfile.mktemp('.html');open(f,'w').write(conv(t))
    subprocess.run([sys.executable,'-W','ignore',os.path.join(os.path.dirname(os.path.abspath(__file__)),'apply.py'),P,f,a,b],check=True)
s=open(P).read();s=re.sub(r'(इंटरैक्टिव मानचित्र: [^<]*?) देखें।',r'\1 देखिए।',s).replace('बड़ा मानचित्र खोलें','बड़ा मानचित्र खोलिए');open(P,'w').write(s)
