from playwright.sync_api import sync_playwright
src=open('make.py').read(); ns={}
exec(src.split("PINS = {}")[0], ns); page=ns['page']
TIP=".tip{margin-top:22px;background:#fff4d1;border-left:10px solid #f4b400;border-radius:14px;padding:18px 24px;font-size:27px;line-height:1.45}"
PINS={}
# 5. Gorkha timeline
T=[('जनवरी 1790','गोरखों ने काली नदी पार कर कुमाऊँ पर अधिकार किया'),('1791','गढ़वाल पर पहला हमला, लंगूरगढ़ नहीं जीत सके'),('14 मई 1804','खुड़बुड़ा (देहरादून) में प्रद्युम्नशाह वीरगति को प्राप्त, गढ़वाल में गोरखा शासन'),('अक्टू.–नवं. 1814','खलंगा (नालापानी) युद्ध, बलभद्र थापा, जनरल जिलेस्पी मारा गया'),('26 अप्रैल 1815','अंग्रेज़ों का अल्मोड़ा पर अधिकार'),('2 दिसंबर 1815','सुगौली संधि पर हस्ताक्षर (अनुमोदन 4 मार्च 1816), काली नदी सीमा'),('28 दिसंबर 1815','सुदर्शन शाह ने टिहरी को राजधानी बनाया')]
rows=''.join(f'<div class=e><div class=d>{d}</div><div class=t>{t}</div></div>' for d,t in T)
PINS['05-gorkha-shasan']=page('उत्तराखंड इतिहास · तिथियों के साथ','गोरखा शासन','1790–1815 · कुमाऊँ लगभग 25 वर्ष, गढ़वाल लगभग 11 वर्ष',
 f'<div class=tl>{rows}</div><div class=tip><b>याद रखें:</b> जनता ने इस दौर को "गोरख्याणी" कहा, जो अत्याचार का पर्याय बन गया।</div>',
 """.tl{position:relative;padding-left:34px}.tl:before{content:"";position:absolute;left:12px;top:10px;bottom:10px;width:6px;background:#a3301c;border-radius:6px}
 .e{position:relative;background:#fff;border:2px solid #dcefea;border-radius:18px;padding:14px 22px;margin-bottom:12px}
 .e:before{content:"";position:absolute;left:-31px;top:22px;width:22px;height:22px;border-radius:50%;background:#f4b400;border:4px solid #a3301c}
 .d{font-weight:700;color:#a3301c;font-size:26px}.t{font-size:28px;line-height:1.38;font-weight:600}"""+TIP)
# 6. tribes
J=[('थारू','सबसे बड़ी जनजाति (91,342)','ऊधम सिंह नगर'),('जौनसारी','दूसरी सबसे बड़ी (88,664)','देहरादून (चकराता क्षेत्र)'),('भोटिया','सीमांत घाटियों की जनजाति','पिथौरागढ़, चमोली'),('बुक्सा (भोक्सा)','विशेष रूप से कमज़ोर जनजाति (PVTG)','तराई-भाबर'),('राजी (वनरावत)','सबसे छोटी (690), PVTG','पिथौरागढ़ (धारचूला-डीडीहाट)')]
cards=''.join(f'<div class=c><b>{n}</b><span>{d}</span><i>{w}</i></div>' for n,d,w in J)
PINS['06-janjatiyan']=page('उत्तराखंड GK · संस्कृति और जनजातियाँ','उत्तराखंड की 5 अनुसूचित जनजातियाँ','जनसंख्या आँकड़े: जनगणना 2011',
 f'<div class=cs>{cards}</div><div class=tip><b>परीक्षा तथ्य:</b> पाँचों जनजातियाँ 1967 के आदेश से अनुसूचित हैं। राज्य में दो PVTG हैं: राजी और बुक्सा।</div>',
 """.cs{display:flex;flex-direction:column;gap:13px}.c{background:#fff;border:2px solid #dcefea;border-left:12px solid #be185d;border-radius:18px;padding:16px 24px;display:grid;grid-template-columns:1fr auto;row-gap:2px}
 .c b{font-size:40px;color:#0f3b2c}.c span{grid-column:1;font-size:27px;font-weight:600}.c i{grid-row:1/3;grid-column:2;align-self:center;font-style:normal;font-size:23px;background:#fce7f3;color:#9d174d;padding:6px 14px;border-radius:999px;text-align:center;max-width:270px}"""+TIP)
# 7. environment movements
A=[('चिपको आंदोलन','26 मार्च 1974, रैणी (चमोली)','गौरा देवी · सूत्रधार चंडी प्रसाद भट्ट · सुंदरलाल बहुगुणा'),('मैती आंदोलन','1995, ग्वालदम (चमोली)','कल्याण सिंह रावत, विवाह पर दुल्हन पौधा लगाती है'),('बीज बचाओ आंदोलन','हेंवल घाटी (टिहरी)','विजय जड़धारी, धूम सिंह नेगी · बारहनाजा खेती'),('पाणी राखो आंदोलन','उफरैंखाल (पौड़ी गढ़वाल)','सच्चिदानंद भारती · चाल-खाल से जल संरक्षण')]
cards=''.join(f'<div class=m><b>{n}</b><span>{w}</span><i>{p}</i></div>' for n,w,p in A)
PINS['07-paryavaran-andolan']=page('उत्तराखंड GK · पर्यावरण','पर्यावरण आंदोलन','उत्तराखंड के जन-आंदोलन: कब, कहाँ और किसने',
 f'<div class=ms>{cards}</div><div class=tip><b>सबसे ज़्यादा पूछा जाता है:</b> चिपको कहाँ से शुरू हुआ (रैणी) और किसने नेतृत्व किया (गौरा देवी)।</div>',
 """.ms{display:flex;flex-direction:column;gap:16px}.m{background:#fff;border:2px solid #dcefea;border-top:10px solid #15803d;border-radius:18px;padding:18px 26px}
 .m b{display:block;font-size:40px;color:#0f3b2c}.m span{display:block;font-size:29px;font-weight:700;color:#15803d;margin:2px 0}.m i{display:block;font-style:normal;font-size:26px;line-height:1.4}"""+TIP)
# 8. PYQ
Q=[('राज्य निर्वाचन आयोग RO 2024 (मुख्य)','जनगणना 2011 में किस ज़िले का जनसंख्या घनत्व सबसे अधिक था?',['हरिद्वार','देहरादून','ऊधम सिंह नगर','नैनीताल'],0,'हरिद्वार (801)'),
   ('हाईकोर्ट ARO 2025','क्षेत्रफल में उत्तराखंड का सबसे बड़ा वन्यजीव अभयारण्य कौन-सा है?',['गोविंद','बिनसर','अस्कोट','केदारनाथ'],3,'केदारनाथ (1972)'),
   ('RO/ARO (महाधिवक्ता कार्यालय) 2024','लघु हिमालय की दक्षिणी सीमा क्या बनाती है?',['मेन सेंट्रल थ्रस्ट','मेन बाउंड्री थ्रस्ट','हिमालयन फ़्रंटल थ्रस्ट','इंडस सूचर लाइन'],1,'MBT, लघु हिमालय को शिवालिक से अलग करता है')]
qs=''
for i,(ex,q,o,a,e) in enumerate(Q):
    opts=''.join(f'<li class="{"ok" if j==a else ""}">{"✓ " if j==a else ""}{x}</li>' for j,x in enumerate(o))
    qs+=f'<div class=q><div class=ex>{ex}</div><div class=qt>{i+1}. {q}</div><ol>{opts}</ol></div>'
PINS['08-pyq-ukpsc']=page('असली प्रश्नपत्रों से · आधिकारिक उत्तर कुंजी','UKPSC ने पूछा था','उत्तराखंड GK के 3 असली प्रश्न, उत्तर सहित',
 f'{qs}<div class=more>647 प्रश्न विषयवार, उत्तर और व्याख्या के साथ →</div>',
 """.q{background:#fff;border:2px solid #dcefea;border-radius:18px;padding:16px 22px;margin-bottom:14px}.ex{display:inline-block;font-size:21px;font-weight:600;background:#dcefea;color:#0f3b2c;padding:3px 12px;border-radius:999px}
 .qt{font-size:29px;font-weight:700;margin:8px 0 8px;line-height:1.35}ol{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:8px}
 li{font-size:24px;padding:7px 14px;border-radius:12px;background:#f3f8f6}li.ok{background:#15803d;color:#fff;font-weight:700}
 .more{margin-top:8px;text-align:center;font-size:30px;font-weight:700;color:#a3301c}""")
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1000,'height':1500})
    for name,h in PINS.items():
        open(f'{name}.html','w').write(h); pg.goto(f'file:///home/claude/pins/{name}.html'); pg.wait_for_timeout(400)
        print(name,'height',pg.evaluate('document.body.scrollHeight')); pg.screenshot(path=f'{name}.png')
    b.close()
