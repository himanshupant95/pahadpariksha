"""Awkward phrasing and spacing scan of the built site: python3 scripts/tone/phrasing.py [--all]"""
import re,glob,html,collections,sys
D=r'\u0900-\u0963\u0966-\u097f'
IM=r'(?:कीजिए|पढ़िए|देखिए|समझिए|चुनिए|लिखिए|खोलिए|जाँचिए|सोचिए|मिलाइए|लगाइए|बताइए|दीजिए|रखिए|बनाइए|छाँटिए|दोहराइए|लीजिए|खोजिए)'
EN=r'(?:करें|पढ़ें|देखें|समझें|चुनें|लिखें|खोलें|जाँचें|सोचें|मिलाएँ|लगाएँ|बताएँ|दें|रखें|दोहराएँ|दबाएँ|लें)'
R={'double stop':r'।\s*।|,\s*,|,\s*।|।\s*,|::|: ?।|\?\s*।|।\s*\?','space before mark':rf'[{D}\w)] +[।,?!)](?!\d)','space after open':r'\( ','no space after mark':rf'[।?!][{D}A-Za-z(]|,[{D}]',
'no space round bracket':rf'[{D}]\((?=[{D}]{{3}})|\)[{D}]','double space':r'\S  +\S','repeated word':rf'(?<![{D}])((?:है|हैं|के|का|की|को|में|से|पर|और|ने|यह|वह|था|थे|थी|कि|तो|भी|इस|उस|एक|गया|हुआ|हुई))\s+\1(?![{D}])',
'conditional + imperative':rf'(?<![{D}])(?:कैसे|कहाँ से|अगर|यदि|जब तक|ताकि|जहाँ भी|जो भी)(?![{D}])[^।?!:,\n]{{0,45}}{IM}(?:\s*,?\s*तो|\s*[।?!,\n]|$)','question + imperative':rf'(?:क्या|कैसे|कब|किस क्रम में)\s{IM}(?=\s*[।:?\n<]|$)',
'mixed forms':rf'{IM}[^।\n]{{0,40}}(?:और|या|, फिर|फिर)[^।\n]{{0,30}}{EN}(?=\s*[।:,\n]|$)|{EN}[^।\n]{{0,40}}(?:और|या|, फिर|फिर)\s[^।\n]{{0,30}}{IM}','imperative + तो':rf'{IM},? तो ',
'fragment after stop':rf'।\s(?:तो|कि|जो|जिसमें|जिससे|जिसका|जिसके|जिसकी|जिसे|ताकि|व)(?![{D}])','glued':rf'(?:है|हैं|था|थे|थी)(?=(?:यह|इस|उस|और|पर|में)[ ,])','mark start':rf'(?m)^\s*[,।;]'}
hit=collections.defaultdict(dict)
for f in glob.glob('dist/**/index.html',recursive=True):
    u=f[5:-11];s=open(f).read();m=re.search(r'<main.*?</main>',s,re.S);b=m[0] if m else s
    b=re.sub(r'<(script|style|svg|noscript|select|code|pre)\b.*?</\1>','\n',b,flags=re.S)
    b=re.sub(r'\s+',' ',b);b=re.sub(r'<br ?/?>|</?(?:p|li|ul|ol|h\d|td|th|tr|table|div|dd|dt|dl|summary|details|figcaption|figure|section|button|label|option|nav|header|article|aside|blockquote|img|input|form|small class|span class="(?!tag|n))[^>]*>','\n',b)
    x=html.unescape(re.sub(r'<[^>]+>','',b));x=re.sub(r'\n\s+','\n',x)
    for k,r in R.items():
        for g in re.finditer(r,x):
            a,z=max(x.rfind('\n',0,g.start())+1,g.start()-70),g.end()+45;t=x[a:z].split('\n')
            t=x[a:min(z,(x.find('\n',g.end())+1 or z+1)-1)].replace('\n',' ⏎ ');hit[k].setdefault(t,[]).append(u)
for k,v in hit.items():
    print(f'## {k}: {len(v)}')
    for t,us in list(v.items())[:(999 if '--all' in sys.argv else 45)]:print(f'  [{us[0]}{"+"+str(len(us)-1) if len(us)>1 else ""}] {t}')
