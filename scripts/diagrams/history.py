"""Original Hindi diagrams for the /history/ chapters (CC BY 4.0, pahadpariksha.in).
Run: python3 scripts/diagrams/history.py  (then rsvg-convert or png.mjs for PNG copies)
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from xml.sax.saxutils import escape
import computer as C
t, box, arrow = C.t, C.box, C.arrow
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'diagrams', 'history')

def page(name, w, h, title, sub, body):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="{C.FONT}" role="img" aria-label="{escape(title)}">
<title>{escape(title)}</title>
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{C.MUTED}"/></marker></defs>
<rect width="{w}" height="{h}" fill="#fafaf9"/>
<rect x="0" y="0" width="{w}" height="8" fill="#b45309"/>
{t(w/2, 52, title, 28, 700, C.NAVY)}
{t(w/2, 82, sub, 16, 400, C.MUTED)}
{body}
<line x1="24" y1="{h-38}" x2="{w-24}" y2="{h-38}" stroke="{C.LINE}"/>
{t(24, h-15, 'pahadpariksha.in · उत्तराखंड का इतिहास', 14, 700, '#b45309', 'start')}
{t(w-24, h-15, 'CC BY 4.0', 13, 400, C.MUTED, 'end')}
</svg>'''
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, name + '.svg'), 'w').write(svg)
    print('wrote', name)

def ladder(name, title, sub, rows, w=900):
    """rows: (unit, head, note, fill, stroke)"""
    y0, bh, gap = 110, 64, 26
    h = y0 + len(rows) * (bh + gap) + 40
    b = []
    for i, (u, hd, note, fill, st) in enumerate(rows):
        y = y0 + i * (bh + gap); x = 60 + i * 28; bw = w - 120 - i * 56
        b.append(box(x, y, bw, bh, fill, st))
        b.append(t(x + 24, y + 28, u, 22, 700, C.NAVY, 'start'))
        b.append(t(x + 24, y + 52, note, 15, 400, C.MUTED, 'start'))
        b.append(t(x + bw - 24, y + 40, hd, 18, 700, st, 'end'))
        if i < len(rows) - 1: b.append(arrow(w / 2, y + bh + 2, w / 2, y + bh + gap - 2))
    page(name, w, h, title, sub, '\n'.join(b))

def steps(name, title, sub, items=None, w=960, per_row=4):
    """items: (year, who, what)"""
    rows = (len(items) + per_row - 1) // per_row
    cw, ch, gx, gy = (w - 80 - (per_row - 1) * 24) / per_row, 150, 24, 40
    h = 110 + rows * (ch + gy) + 30
    b = []
    cols = [(C.AMBER_L, C.AMBER), (C.TEAL_L, C.TEAL), (C.SKY_L, C.SKY), (C.VIO_L, C.VIO), (C.ROSE_L, C.ROSE)]
    for i, (yr, who, what) in enumerate(items):
        r, c = divmod(i, per_row)
        x, y = 40 + c * (cw + gx), 110 + r * (ch + gy)
        f, s = cols[i % len(cols)]
        b.append(box(x, y, cw, ch, f, s))
        b.append(f'<circle cx="{x+30}" cy="{y+30}" r="18" fill="{s}"/>' + t(x + 30, y + 37, str(i + 1), 18, 700, '#fff'))
        b.append(t(x + 58, y + 37, yr, 17, 700, s, 'start'))
        b.append(t(x + cw / 2, y + 80, who, 20, 700, C.NAVY))
        for k, line in enumerate(what.split('|')):
            b.append(t(x + cw / 2, y + 108 + k * 22, line, 15, 400, C.MUTED))
        if c < per_row - 1 and i < len(items) - 1:
            b.append(arrow(x + cw + 2, y + ch / 2, x + cw + gx - 2, y + ch / 2))
    page(name, w, h, title, sub, '\n'.join(b))

steps('chand-safar', 'चंद राजवंश की कहानी: 8 पड़ाव', 'चंपावत से अल्मोड़ा तक, लगभग 1025 से 1790 ई.', w=720, per_row=2, items=[
    ('लगभग 1025', 'सोमचंद', 'झूसी से आए|राजधानी चंपावत'),
    ('1365-1420', 'गरुड़ ज्ञानचंद', 'फ़िरोज़ तुगलक से तराई|सोर की विजय'),
    ('लगभग 1451', 'भारतीचंद', '12 वर्ष का घेरा|डोटी से आज़ादी'),
    ('लगभग 1563', 'बालो कल्याणचंद', 'नई राजधानी|अल्मोड़ा'),
    ('1565-1597', 'रुद्रचंद', 'अकबर से भेंट|रुद्रपुर, धर्म-निर्णय'),
    ('1638-1678', 'बाज बहादुर चंद', 'शाहजहाँ से उपाधि|बाजपुर, एक हथिया देवाल'),
    ('1708-1720', 'जगतचंद', 'कुमाऊँ का स्वर्ण काल|श्रीनगर तक धावा'),
    ('1790', 'महेंद्रचंद', 'गोरखा आक्रमण|चंद शासन का अंत'),
])
ladder('chand-prashasan', 'चंद प्रशासन की सीढ़ी', 'राजा से गाँव तक कौन किसके ऊपर था', [
    ('राजा', 'सर्वोच्च', 'भूमि का स्वामी, सबसे बड़ा न्यायाधीश, दीवान और बक्सी साथ में', '#fef3c7', '#b45309'),
    ('मंडल', 'सामंत (रजवार)', 'जीते हुए राज्य, पुराने शासक ही सामंत बने', '#ffe4e6', '#be123c'),
    ('परगना', 'सीकदार या बक्सी', 'जैसे काली कुमाऊँ, सोर, सीरा, पाली पछाऊँ', '#e0f2fe', '#0369a1'),
    ('गर्खा (पट्टी)', 'नेगी', 'नेगी पद का नाम था, जाति का नहीं', '#ede9fe', '#6d28d9'),
    ('गाँव', 'सयाना या बूढ़ा', 'साथ में पधान, कोटाल (हिसाब), पहरी (चौकीदार)', '#ccfbf1', '#0f766e'),
])

steps('parmar-safar', 'परमार वंश की कहानी: 8 पड़ाव', 'चाँदपुर गढ़ी से खुड़बुड़ा तक, 888 से 1804 ई.', w=720, per_row=2, items=[
    ('888 ई. (प्रचलित)', 'कनकपाल', 'चाँदपुर गढ़ी में|वंश की नींव'),
    ('37वें राजा', 'अजयपाल', '52 गढ़ एक किए|देवलगढ़, फिर श्रीनगर'),
    ('लगभग 1575-1591', 'बलभद्र शाह', 'नाम के साथ|शाह उपाधि शुरू'),
    ('लगभग 1591-1611', 'मानशाह', 'लक्ष्मीचंद के 7 हमले विफल|चंपावत तक धावा'),
    ('1622-1631', 'महीपतशाह', 'गर्वभंजन उपाधि|तिब्बत पर तीन आक्रमण'),
    ('1631 के बाद', 'रानी कर्णावती', 'मुगल सेना हारी|नाक-कटी रानी'),
    ('1688', 'फतेहशाह', 'भंगाणी का युद्ध|दरबार में नवरत्न'),
    ('14 मई 1804', 'प्रद्युम्नशाह', 'खुड़बुड़ा में वीरगति|गोरखा शासन शुरू'),
])
steps('parmar-rajdhani', 'गढ़वाल की राजधानियाँ', 'परमार राज्य का केंद्र कैसे खिसका', w=900, per_row=3, items=[
    ('पहली राजधानी', 'चाँदपुर गढ़ी', 'चमोली|आज ASI स्मारक'),
    ('अजयपाल', 'देवलगढ़', 'पौड़ी|कुलदेवी राजराजेश्वरी'),
    ('प्रायः 1517 ई.', 'श्रीनगर', 'अलकनंदा के किनारे|1803-04 तक राजधानी'),
])

steps('gorkha-safar', 'गोरख्याणी की कहानी: 8 पड़ाव', 'काली पार करने से सुगौली की संधि तक, 1790 से 1816', w=720, per_row=2, items=[
    ('जनवरी 1790', 'काली पार', 'दो रास्तों से हमला|चैत्र में अल्मोड़ा हाथ में'),
    ('1791', 'लंगूरगढ़', 'किला नहीं जीत पाए|गढ़वाल से 25,000 सालाना'),
    ('1803', 'भूकंप और हमला', 'बाराहाट, चमुआ में|प्रद्युम्नशाह की हार'),
    ('14 मई 1804', 'खुड़बुड़ा', 'प्रद्युम्नशाह वीरगति|गढ़वाल पर गोरखा राज'),
    ('1804-1815', 'गोरख्याणी', 'भारी कर, दास-प्रथा|दिव्य वाला न्याय'),
    ('31 अक्टू. 1814', 'खलंगा', 'बलभद्र और 600 गोरखा|जिलेस्पी मारा गया'),
    ('26-27 अप्रैल 1815', 'अल्मोड़ा', 'अंग्रेज़ों का अधिकार|अगले दिन समझौता'),
    ('2 दिसं. 1815', 'सुगौली', '4 मार्च 1816 को अनुमोदन|काली नदी सीमा'),
])
ladder('gorkha-prashasan', 'गोरखा शासन की सीढ़ी', 'काठमांडू से गाँव तक हुक्म कैसे पहुँचता था', [
    ('नेपाल नरेश', 'काठमांडू में', 'असली मालिक, जो पहाड़ में रहता ही नहीं था', '#fef3c7', '#b45309'),
    ('सुब्बा', 'प्रांत का शासक', 'कुमाऊँ का पहला सुब्बा जोगा मल्ल शाह', '#ffe4e6', '#be123c'),
    ('काजी और नायब सुब्बा', 'सहायक', 'नायब सुब्बा सैनिक अधिकारी होता था', '#e0f2fe', '#0369a1'),
    ('सैनिक कमांडेंट', 'इकाई का प्रमुख', 'दीवानी और छोटे फौजदारी मामले भी यही निपटाता', '#ede9fe', '#6d28d9'),
    ('गाँव', 'सयाना, थोकदार', 'राजकर के ऊपर अपना दस्तूर भी वसूलते', '#ccfbf1', '#0f766e'),
])
