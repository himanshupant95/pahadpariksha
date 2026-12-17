"""A3 history timeline poster (Hindi + English) from src/data/timeline.json. Facts are those of the /history/ chapters."""
import kit_base as K, json
T = json.load(open(K.ROOT + '/src/data/timeline.json'))
css = '''.er{display:grid;grid-template-columns:50mm 1fr;gap:0 6mm;margin:0 0 4mm}.eh{background:var(--c);color:#fff;border-radius:3mm;padding:4mm;font-weight:700;font-size:15.5pt;line-height:1.35;display:flex;align-items:center}
.ei{border-left:1.1mm solid var(--c);padding:.6mm 0 .6mm 0}.ei div{display:grid;grid-template-columns:54mm 1fr;gap:4mm;padding:1.75mm 0 1.75mm 6mm;position:relative;font-size:13.2pt;line-height:1.4}.ei div::before{content:"";position:absolute;left:-2.25mm;top:3.5mm;width:3.4mm;height:3.4mm;border-radius:50%;background:#fff;border:.9mm solid var(--c);box-sizing:border-box}.ei b{color:var(--c)}.tl{margin-top:5mm}'''
for L in ('hi', 'en'):
    h = L == 'hi'; i = 0 if h else 1
    body = '<div class="tl">' + ''.join(f'<div class="er" style="--c:{e["color"]}"><div class="eh">{e[L]}</div><div class="ei">' + ''.join(f'<div><b>{x[i]}</b><span>{x[2 + i]}</span></div>' for x in e['items']) + '</div></div>' for e in T['eras']) + '</div>'
    K.CRED[L] = 'स्रोत और विस्तार: पहाड़ परीक्षा के इतिहास अध्याय। मुफ़्त उपयोग, नाम के साथ (CC BY 4.0)।' if h else 'Sources and detail: the history chapters on Pahad Pariksha. Free to use with credit (CC BY 4.0).'
    K.pdf(f'uttarakhand-history-timeline-{L}', [K.page(L, 'उत्तराखंड का इतिहास: एक पन्ने पर' if h else 'History of Uttarakhand on One Page', 'पाषाण काल से 2020 तक, 29 मुख्य घटनाएँ' if h else 'From the Stone Age to 2020: 29 key events', body, '/gk/uttarakhand-history-timeline/', size='A3')], 'A3', 'उत्तराखंड इतिहास समयरेखा' if h else 'Uttarakhand History Timeline', extra=css)
    K.png(f'timeline-{L}', f'uttarakhand-history-timeline-{L}', 1, 2000)
print(sum(len(e['items']) for e in T['eras']), 'events')
