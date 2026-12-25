"""Put a rewritten chapter body in place, keeping the old tables, figures, diagrams, tricks and lists.
Usage: python3 scripts/tone/apply.py <page.astro> <new.html> <first section id> <first section id to keep after it>
Placeholders in new.html: {{T0}} table, {{F0}} Figure, {{D0}} Diagram, {{K0}} trick, {{O0}} ol.steps, {{L0}} ol.timeline, {{R0}} fig-row with its figures, {{M0}} map-grid, {{G0}} chips2 list (numbered in page order)."""
import re,sys,datetime
P,N,a,b=sys.argv[1:5];o=open(P).read();n=open(N).read()
i=o.index(f'<section id="{a}"');j=o.index(f'<section id="{b}"');body=o[i:j];g=lambda r:re.findall(r,body,re.S)
M={'D':g(r'<Diagram .*?/>'),'T':g(r'<table.*?</table>'),'F':g(r'<Figure .*?/>'),'K':g(r'<div class="trick">.*?</div>'),'O':g(r'<ol class="steps">.*?</ol>'),'L':g(r'<ol class="timeline">.*?</ol>'),'R':g(r'<div class="fig-row">.*?</div>'),'M':g(r'<div class="map-grid">.*?</figure>\s*</div>'),'G':g(r'<ul class="chips2">.*?</ul>')}
M['O']=[re.sub(r'(<li><b>[^<]*</b>)(?=[^:\s])',r'\1: ',x) for x in M['O']]
used=set(re.findall(r'\{\{([A-Z]\d+)\}\}',n))
print('found',{k:len(v) for k,v in M.items()},'NOT USED:',[f'{k}{x}' for k,v in M.items() for x in range(len(v)) if f'{k}{x}' not in used])
n=re.sub(r'\{\{([A-Z])(\d+)\}\}',lambda m:M[m[1]][int(m[2])],n)
s=o[:i]+n.strip()+'\n\n'+o[j:]
s=re.sub(r'updated="[\d-]+"',f'updated="{datetime.date.today()}"',s,count=1).replace('हर प्रश्न का उत्तर चुनें: सही','हर प्रश्न का उत्तर चुनिए। सही')
open(P,'w').write(s)
