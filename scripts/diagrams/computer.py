"""Original Hindi diagrams for the /computer/ section (CC BY 4.0, pahadpariksha.in).

Writes SVG to public/diagrams/computer/<name>.svg. PNG copies are made by png.mjs (sharp)
on a machine with Noto Sans Devanagari installed, and committed alongside.
Run:  python3 scripts/diagrams/computer.py && node scripts/diagrams/png.mjs
"""
import os
from xml.sax.saxutils import escape

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'diagrams', 'computer')
FONT = "'Noto Sans Devanagari','Nirmala UI','Mangal','Mukta',sans-serif"
INK, MUTED, TEAL, TEAL_L, NAVY, AMBER, AMBER_L, ROSE, ROSE_L, SKY, SKY_L, VIO, VIO_L, LINE = (
    '#1c1917', '#57534e', '#0f766e', '#ccfbf1', '#1e293b', '#b45309', '#fef3c7', '#be123c', '#ffe4e6',
    '#0369a1', '#e0f2fe', '#6d28d9', '#ede9fe', '#d6d3d1')


def t(x, y, s, size=18, w=400, fill=INK, anchor='middle', extra=''):
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}" {extra}>{escape(s)}</text>'


def box(x, y, w, h, fill, stroke, r=14, sw=2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def arrow(x1, y1, x2, y2, col=MUTED, sw=3, both=False):
    s = f' marker-start="url(#ah)"' if both else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{sw}" marker-end="url(#ah)"{s}/>'


def page(name, w, h, title, sub, body):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" font-family="{FONT}" role="img" aria-label="{escape(title)}">
<title>{escape(title)}</title>
<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{MUTED}"/></marker></defs>
<rect width="{w}" height="{h}" fill="#fafaf9"/>
<rect x="0" y="0" width="{w}" height="8" fill="{TEAL}"/>
{t(w/2, 52, title, 28, 700, NAVY)}
{t(w/2, 82, sub, 16, 400, MUTED)}
{body}
<line x1="24" y1="{h-38}" x2="{w-24}" y2="{h-38}" stroke="{LINE}"/>
{t(24, h-15, 'pahadpariksha.in · कंप्यूटर का आधारभूत ज्ञान', 14, 700, TEAL, 'start')}
{t(w-24, h-15, 'CC BY 4.0 · स्रोत लिखकर मुफ़्त प्रयोग करें', 13, 400, MUTED, 'end')}
</svg>'''
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8') as f:
        f.write(svg)
    print('wrote', name)


# 1. Block diagram
def block():
    b = []
    b.append(box(40, 190, 170, 120, SKY_L, SKY)); b.append(t(125, 238, 'इनपुट यूनिट', 20, 700, SKY))
    b.append(t(125, 266, 'कीबोर्ड, माउस,', 14, 400, MUTED)); b.append(t(125, 286, 'स्कैनर, माइक', 14, 400, MUTED))
    b.append(box(290, 120, 320, 260, TEAL_L, TEAL, 18, 3)); b.append(t(450, 152, 'CPU (Central Processing Unit)', 21, 700, TEAL))
    b.append(box(310, 170, 135, 80, '#fff', TEAL)); b.append(t(377, 196, 'ALU', 20, 700)); b.append(t(377, 216, 'Arithmetic Logic Unit', 11, 600, TEAL)); b.append(t(377, 236, 'गणना, तुलना', 13, 400, MUTED))
    b.append(box(455, 170, 135, 80, '#fff', TEAL)); b.append(t(522, 196, 'CU', 20, 700)); b.append(t(522, 216, 'Control Unit', 11, 600, TEAL)); b.append(t(522, 236, 'नियंत्रण', 13, 400, MUTED))
    b.append(box(310, 262, 280, 44, '#fff', TEAL)); b.append(t(450, 290, 'रजिस्टर: सबसे तेज़ अस्थायी भंडार', 14, 600))
    b.append(t(450, 340, 'ALU + CU + रजिस्टर = CPU', 15, 700, TEAL))
    b.append(box(690, 190, 170, 120, AMBER_L, AMBER)); b.append(t(775, 238, 'आउटपुट यूनिट', 20, 700, AMBER))
    b.append(t(775, 266, 'मॉनिटर, प्रिंटर,', 14, 400, MUTED)); b.append(t(775, 286, 'स्पीकर', 14, 400, MUTED))
    b.append(box(290, 445, 320, 80, VIO_L, VIO)); b.append(t(450, 479, 'मेमोरी', 20, 700, VIO)); b.append(t(450, 505, 'प्राथमिक: RAM, ROM, कैश', 14, 400, MUTED))
    b.append(arrow(212, 250, 286, 250)); b.append(arrow(612, 250, 686, 250))
    b.append(arrow(450, 386, 450, 440, both=True))
    b.append(t(450, 575, 'डेटा का रास्ता: इनपुट → प्रोसेस (CPU) → आउटपुट, बीच में भंडारण (मेमोरी)', 16, 600, NAVY))
    page('block-diagram', 900, 650, 'कंप्यूटर का ब्लॉक आरेख', 'कंप्यूटर के मुख्य हिस्से और डेटा किस क्रम में चलता है', '\n'.join(b))


# 2. Memory pyramid
def pyramid():
    rows = [('रजिस्टर', 'CPU के अंदर', ROSE, ROSE_L), ('कैश', 'CPU और RAM के बीच', AMBER, AMBER_L), ('RAM', 'मुख्य मेमोरी, अस्थायी', TEAL, TEAL_L),
            ('SSD', 'फ़्लैश, स्थायी', SKY, SKY_L), ('हार्ड डिस्क', 'चुंबकीय, स्थायी', VIO, VIO_L), ('CD / DVD / टेप', 'सबसे धीमे, सस्ते', MUTED, '#f5f5f4')]
    b = []; cx = 450; top = 115; hgt = 62
    for i, (n, d, c, l) in enumerate(rows):
        y = top + i * hgt; w1 = 110 + i * 80; w2 = 110 + (i + 1) * 80
        pts = f'{cx-w1/2},{y} {cx+w1/2},{y} {cx+w2/2},{y+hgt-4} {cx-w2/2},{y+hgt-4}'
        b.append(f'<polygon points="{pts}" fill="{l}" stroke="{c}" stroke-width="2"/>')
        b.append(t(cx, y + 28, n, 19, 700, c)); b.append(t(cx, y + 48, d, 13, 400, MUTED))
    b.append(arrow(95, 480, 95, 125, ROSE)); b.append(t(72, 302, 'गति और क़ीमत बढ़ती है', 15, 700, ROSE, 'middle', 'transform="rotate(-90 72 302)"'))
    b.append(arrow(805, 125, 805, 480, SKY)); b.append(t(828, 302, 'क्षमता बढ़ती है', 15, 700, SKY, 'middle', 'transform="rotate(-90 828 302)"'))
    b.append(t(450, 520, 'ऊपर: छोटी, तेज़, महँगी · नीचे: बड़ी, धीमी, सस्ती', 16, 600, NAVY))
    page('memory-hierarchy', 900, 590, 'मेमोरी का पिरामिड', 'सबसे तेज़ से सबसे धीमी मेमोरी तक का क्रम', '\n'.join(b))


# 3. Generations timeline
def generations():
    g = [('पहली', '1940–56', 'वैक्यूम ट्यूब', 'ENIAC', ROSE, ROSE_L), ('दूसरी', '1956–63', 'ट्रांज़िस्टर', 'IBM 1401', AMBER, AMBER_L),
         ('तीसरी', '1964–71', 'IC (चिप)', 'IBM 360', TEAL, TEAL_L), ('चौथी', '1971–अब', 'माइक्रोप्रोसेसर', 'PC, लैपटॉप', SKY, SKY_L),
         ('पाँचवीं', 'वर्तमान', 'AI, समानांतर', 'रोबोट, AI', VIO, VIO_L)]
    b = [f'<line x1="60" y1="300" x2="1040" y2="300" stroke="{LINE}" stroke-width="6" stroke-linecap="round"/>']
    for i, (n, yr, tech, ex, c, l) in enumerate(g):
        x = 150 + i * 200
        b.append(f'<circle cx="{x}" cy="300" r="16" fill="{c}"/>')
        b.append(box(x - 85, 130, 170, 140, l, c))
        b.append(t(x, 166, n + ' पीढ़ी', 19, 700, c)); b.append(t(x, 192, yr, 15, 600, MUTED))
        b.append(t(x, 226, tech, 18, 700)); b.append(t(x, 252, ex, 14, 400, MUTED))
    b.append(t(550, 370, 'हर पीढ़ी में कंप्यूटर: छोटा → सस्ता → तेज़ → कम गर्म', 18, 700, NAVY))
    b.append(t(550, 402, 'याद रखें: ट्यूब, ट्रांज़िस्टर, IC, माइक्रोप्रोसेसर, AI', 16, 400, MUTED))
    page('computer-generations', 1100, 480, 'कंप्यूटर की पाँच पीढ़ियाँ', 'हर पीढ़ी की मुख्य तकनीक और उदाहरण', '\n'.join(b))


# 4. Flowchart symbols + example
def flowchart():
    b = []
    sym = [('अंडाकार', 'आरंभ / समाप्ति'), ('समांतर चतुर्भुज', 'इनपुट / आउटपुट'), ('आयत', 'प्रक्रिया / गणना'), ('हीरा', 'निर्णय (हाँ / नहीं)'), ('तीर', 'प्रवाह की दिशा')]
    y = 130
    for i, (n, d) in enumerate(sym):
        yy = y + i * 78; cx = 110
        if i == 0: b.append(f'<ellipse cx="{cx}" cy="{yy+25}" rx="60" ry="24" fill="{TEAL_L}" stroke="{TEAL}" stroke-width="2"/>')
        if i == 1: b.append(f'<polygon points="{cx-50},{yy+48} {cx-30},{yy+2} {cx+60},{yy+2} {cx+40},{yy+48}" fill="{SKY_L}" stroke="{SKY}" stroke-width="2"/>')
        if i == 2: b.append(box(cx - 55, yy + 2, 110, 46, AMBER_L, AMBER, 4))
        if i == 3: b.append(f'<polygon points="{cx},{yy-4} {cx+52},{yy+25} {cx},{yy+54} {cx-52},{yy+25}" fill="{ROSE_L}" stroke="{ROSE}" stroke-width="2"/>')
        if i == 4: b.append(arrow(cx - 50, yy + 25, cx + 50, yy + 25))
        b.append(t(190, yy + 22, n, 18, 700, INK, 'start')); b.append(t(190, yy + 44, d, 15, 400, MUTED, 'start'))
    # example
    ex = 640
    b.append(t(ex, 125, 'उदाहरण: दो संख्याओं में बड़ी', 17, 700, NAVY))
    b.append(f'<ellipse cx="{ex}" cy="165" rx="60" ry="22" fill="{TEAL_L}" stroke="{TEAL}" stroke-width="2"/>'); b.append(t(ex, 171, 'आरंभ', 16, 600))
    b.append(arrow(ex, 188, ex, 212))
    b.append(f'<polygon points="{ex-80},{262} {ex-60},{216} {ex+80},{216} {ex+60},{262}" fill="{SKY_L}" stroke="{SKY}" stroke-width="2"/>'); b.append(t(ex, 245, 'A और B पढ़ो', 16, 600))
    b.append(arrow(ex, 264, ex, 288))
    b.append(f'<polygon points="{ex},{290} {ex+70},{335} {ex},{380} {ex-70},{335}" fill="{ROSE_L}" stroke="{ROSE}" stroke-width="2"/>'); b.append(t(ex, 341, 'A > B ?', 16, 700))
    b.append(arrow(ex - 70, 335, ex - 150, 335)); b.append(t(ex - 110, 325, 'हाँ', 14, 700, TEAL))
    b.append(arrow(ex + 70, 335, ex + 150, 335)); b.append(t(ex + 110, 325, 'नहीं', 14, 700, ROSE))
    b.append(f'<polygon points="{ex-250},{380} {ex-232},{350} {ex-150},{350} {ex-168},{380}" fill="{SKY_L}" stroke="{SKY}" stroke-width="2"/>'); b.append(t(ex - 200, 370, 'A छापो', 14, 600))
    b.append(f'<polygon points="{ex+150},{380} {ex+168},{350} {ex+250},{350} {ex+232},{380}" fill="{SKY_L}" stroke="{SKY}" stroke-width="2"/>'); b.append(t(ex + 200, 370, 'B छापो', 14, 600))
    b.append(f'<path d="M{ex-200},382 L{ex-200},440 L{ex-62},440" fill="none" stroke="{MUTED}" stroke-width="3" marker-end="url(#ah)"/>')
    b.append(f'<path d="M{ex+200},382 L{ex+200},440 L{ex+62},440" fill="none" stroke="{MUTED}" stroke-width="3" marker-end="url(#ah)"/>')
    b.append(f'<ellipse cx="{ex}" cy="440" rx="60" ry="22" fill="{TEAL_L}" stroke="{TEAL}" stroke-width="2"/>'); b.append(t(ex, 446, 'समाप्त', 16, 600))
    page('flowchart-symbols', 960, 560, 'फ़्लोचार्ट के चिह्न', 'हर चिह्न का अर्थ और एक छोटा उदाहरण', '\n'.join(b))


# 5. OS layers
def os_layers():
    L = [('उपयोगकर्ता (आप)', 'माउस से क्लिक, कमांड टाइप', ROSE, ROSE_L), ('एप्लिकेशन', 'Word, ब्राउज़र, गेम', AMBER, AMBER_L),
         ('शेल', 'आपकी बात कर्नेल तक पहुँचाता है', SKY, SKY_L), ('कर्नेल (OS का केंद्र)', 'प्रोसेस, मेमोरी, फ़ाइल, डिवाइस प्रबंधन', TEAL, TEAL_L),
         ('हार्डवेयर', 'CPU, RAM, डिस्क, प्रिंटर', VIO, VIO_L)]
    b = []
    for i, (n, d, c, l) in enumerate(L):
        y = 120 + i * 82; inset = i * 30
        b.append(box(120 + inset, y, 660 - 2 * inset, 66, l, c)); b.append(t(450, y + 30, n, 20, 700, c)); b.append(t(450, y + 54, d, 14, 400, MUTED))
    b.append(f'<path d="M70,135 L70,500" stroke="{MUTED}" stroke-width="3" marker-end="url(#ah)"/>')
    b.append(t(52, 320, 'आपका निर्देश नीचे जाता है', 14, 700, MUTED, 'middle', 'transform="rotate(-90 52 320)"'))
    b.append(t(450, 560, 'OS = उपयोगकर्ता और हार्डवेयर के बीच का "मैनेजर"', 18, 700, NAVY))
    page('os-layers', 900, 630, 'ऑपरेटिंग सिस्टम की परतें', 'आपका क्लिक हार्डवेयर तक कैसे पहुँचता है', '\n'.join(b))


# 6. Topologies
def topologies():
    b = []
    def node(x, y, c=TEAL): return f'<circle cx="{x}" cy="{y}" r="13" fill="#fff" stroke="{c}" stroke-width="3"/>'
    def ln(x1, y1, x2, y2, c=MUTED): return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c}" stroke-width="2.5"/>'
    cells = [(30, 110), (380, 110), (730, 110), (205, 380), (555, 380)]
    names = [('बस', 'एक मुख्य केबल; केबल टूटी तो सब बंद'), ('स्टार', 'केंद्र में हब/स्विच; आज सबसे आम'), ('रिंग', 'गोल घेरा; डेटा एक दिशा में'),
             ('मेश', 'हर नोड हर नोड से; केबल = n(n−1)/2'), ('ट्री', 'शाखाओं वाली; स्टार + बस का मेल')]
    for (x, y), (n, d) in zip(cells, names):
        b.append(box(x, y, 330, 250, '#fff', LINE)); b.append(t(x + 165, y + 34, n, 21, 700, TEAL)); b.append(t(x + 165, y + 232, d, 13, 400, MUTED))
    # bus
    x, y = cells[0]; b.append(ln(x + 40, y + 140, x + 290, y + 140, NAVY))
    for i in range(5):
        nx = x + 60 + i * 52; ny = y + (90 if i % 2 == 0 else 190); b.append(ln(nx, y + 140, nx, ny)); b.append(node(nx, ny))
    # star
    x, y = cells[1]; cx, cy = x + 165, y + 135
    import math
    for i in range(6):
        a = i * math.pi / 3; nx, ny = cx + 80 * math.cos(a), cy + 70 * math.sin(a); b.append(ln(cx, cy, nx, ny)); b.append(node(nx, ny))
    b.append(box(cx - 26, cy - 16, 52, 32, AMBER_L, AMBER, 6)); b.append(t(cx, cy + 6, 'स्विच', 12, 700, AMBER))
    # ring
    x, y = cells[2]; cx, cy = x + 165, y + 135
    cy = y + 125
    pts = [(cx + 80 * math.cos(i * math.pi / 3 - math.pi / 2), cy + 62 * math.sin(i * math.pi / 3 - math.pi / 2)) for i in range(6)]
    for i in range(6): b.append(ln(*pts[i], *pts[(i + 1) % 6]))
    for p in pts: b.append(node(*p))
    # mesh
    x, y = cells[3]; cx, cy = x + 165, y + 128
    pts = [(cx + 75 * math.cos(i * 2 * math.pi / 5 - math.pi / 2), cy + 68 * math.sin(i * 2 * math.pi / 5 - math.pi / 2)) for i in range(5)]
    for i in range(5):
        for j in range(i + 1, 5): b.append(ln(*pts[i], *pts[j]))
    for p in pts: b.append(node(*p))
    b.append(t(x + 300, y + 70, '5 नोड →', 13, 700, ROSE, 'end')); b.append(t(x + 300, y + 88, '10 केबल', 13, 700, ROSE, 'end'))
    # tree
    x, y = cells[4]; root = (x + 165, y + 70); mids = [(x + 95, y + 130), (x + 235, y + 130)]
    for m in mids:
        b.append(ln(*root, *m))
        for dx in (-35, 35): b.append(ln(*m, m[0] + dx, y + 190)); b.append(node(m[0] + dx, y + 190))
        b.append(node(*m))
    b.append(node(*root, AMBER))
    page('network-topologies', 1090, 700, 'नेटवर्क टोपोलॉजी', 'कंप्यूटर आपस में किस ढंग से जुड़ते हैं: पाँच मुख्य बनावटें', '\n'.join(b))


# 7. OSI vs TCP/IP
def osi():
    L = [('7', 'एप्लिकेशन', 'HTTP, FTP, SMTP, DNS', ROSE, ROSE_L), ('6', 'प्रेज़ेंटेशन', 'एन्क्रिप्शन, कम्प्रेशन', ROSE, ROSE_L), ('5', 'सेशन', 'संवाद शुरू/बंद', ROSE, ROSE_L),
         ('4', 'ट्रांसपोर्ट', 'TCP, UDP · सेगमेंट', AMBER, AMBER_L), ('3', 'नेटवर्क', 'IP, राउटर · पैकेट', TEAL, TEAL_L),
         ('2', 'डेटा लिंक', 'MAC, स्विच · फ़्रेम', SKY, SKY_L), ('1', 'फ़िज़िकल', 'केबल, हब · बिट', SKY, SKY_L)]
    b = [t(270, 118, 'OSI मॉडल (7 परतें)', 18, 700, NAVY), t(720, 118, 'TCP/IP मॉडल (4 परतें)', 18, 700, NAVY)]
    for i, (n, name, ex, c, l) in enumerate(L):
        y = 135 + i * 62
        b.append(box(60, y, 420, 54, l, c, 10)); b.append(f'<circle cx="92" cy="{y+27}" r="17" fill="{c}"/>'); b.append(t(92, y + 33, n, 16, 700, '#fff'))
        b.append(t(122, y + 25, name, 18, 700, INK, 'start')); b.append(t(122, y + 45, ex, 13, 400, MUTED, 'start'))
    grp = [(0, 3, 'एप्लिकेशन', ROSE, ROSE_L), (3, 1, 'ट्रांसपोर्ट', AMBER, AMBER_L), (4, 1, 'इंटरनेट', TEAL, TEAL_L), (5, 2, 'नेटवर्क एक्सेस (लिंक)', SKY, SKY_L)]
    for s, n, name, c, l in grp:
        y = 135 + s * 62; h = n * 62 - 8
        b.append(box(560, y, 320, h, l, c, 10)); b.append(t(720, y + h / 2 + 7, name, 19, 700, c))
        b.append(arrow(486, y + h / 2, 554, y + h / 2))
    b.append(t(470, 600, 'याद करें (नीचे से ऊपर): Please Do Not Throw Sausage Pizza Away', 15, 600, MUTED))
    page('osi-tcpip-model', 940, 680, 'OSI और TCP/IP मॉडल', 'नेटवर्क संचार की परतें, उनके प्रोटोकॉल और डिवाइस', '\n'.join(b))


# 8. URL anatomy + DNS
def url_dns():
    parts = [('https://', 'प्रोटोकॉल', ROSE), ('www.', 'सबडोमेन', AMBER), ('pahadpariksha', 'डोमेन नाम', TEAL), ('.in', 'TLD (देश)', SKY), ('/computer/', 'पाथ', VIO), ('#quiz', 'पेज का हिस्सा', MUTED)]
    widths = [110, 70, 190, 50, 140, 80]
    b = []; x = (1000 - sum(widths)) / 2
    for (s, n, c), w in zip(parts, widths):
        b.append(f'<rect x="{x}" y="125" width="{w}" height="50" fill="#fff" stroke="{c}" stroke-width="3"/>')
        b.append(t(x + w / 2, 158, s, 19, 700, c, 'middle', 'font-family="ui-monospace,Consolas,monospace"'))
        b.append(f'<line x1="{x+w/2}" y1="178" x2="{x+w/2}" y2="200" stroke="{c}" stroke-width="2"/>'); b.append(t(x + w / 2, 222, n, 15, 700, c))
        x += w
    b.append(t(500, 290, 'DNS: नाम से IP पता कैसे मिलता है', 21, 700, NAVY))
    steps = [('1', 'आप ब्राउज़र में', 'pahadpariksha.in लिखते हैं'), ('2', 'ब्राउज़र DNS से', 'पूछता है: इसका IP?'), ('3', 'DNS बताता है', 'IP पता (जैसे 185.199.x.x)'), ('4', 'ब्राउज़र उस सर्वर से', 'पेज लाकर दिखाता है')]
    for i, (n, a, c2) in enumerate(steps):
        x = 40 + i * 240
        b.append(box(x, 320, 200, 110, TEAL_L if i % 2 == 0 else SKY_L, TEAL if i % 2 == 0 else SKY))
        b.append(f'<circle cx="{x+100}" cy="320" r="16" fill="{NAVY}"/>'); b.append(t(x + 100, 326, n, 15, 700, '#fff'))
        b.append(t(x + 100, 368, a, 16, 700)); b.append(t(x + 100, 394, c2, 14, 400, MUTED))
        if i < 3: b.append(arrow(x + 204, 375, x + 236, 375))
    b.append(t(500, 470, 'DNS = इंटरनेट की "फ़ोन बुक": नाम याद रखिए, नंबर DNS ढूँढ देगा', 16, 600, MUTED))
    page('url-anatomy-dns', 1000, 540, 'URL के हिस्से और DNS', 'एक वेब पता किन टुकड़ों से बनता है और खुलता कैसे है', '\n'.join(b))


# 9. Cloud models
def cloud():
    layers = ['ऐप्लिकेशन', 'डेटा', 'रनटाइम', 'ऑपरेटिंग सिस्टम', 'वर्चुअलाइज़ेशन', 'सर्वर', 'स्टोरेज', 'नेटवर्क']
    cols = [('अपना सर्वर', 'सब आपका', 8), ('IaaS', 'Infrastructure as a Service · Amazon EC2', 4), ('PaaS', 'Platform as a Service · App Engine', 2), ('SaaS', 'Software as a Service · Gmail', 0)]
    b = []
    for ci, (name, ex, mine) in enumerate(cols):
        x = 40 + ci * 230
        b.append(t(x + 100, 118, name, 21, 700, NAVY)); b.append(t(x + 100, 140, ex, 11.5, 600, MUTED))
        for li, ln_ in enumerate(layers):
            y = 155 + li * 44; own = li < mine
            b.append(box(x, y, 200, 38, ROSE_L if own else TEAL_L, ROSE if own else TEAL, 8, 1.5)); b.append(t(x + 100, y + 25, ln_, 14, 600))
    b.append(box(250, 525, 22, 22, ROSE_L, ROSE, 4, 1.5)); b.append(t(280, 542, 'आप सँभालते हैं', 15, 600, INK, 'start'))
    b.append(box(520, 525, 22, 22, TEAL_L, TEAL, 4, 1.5)); b.append(t(550, 542, 'क्लाउड कंपनी सँभालती है', 15, 600, INK, 'start'))
    page('cloud-service-models', 960, 620, 'क्लाउड के सेवा मॉडल: IaaS, PaaS, SaaS', 'किस मॉडल में कौन-सा हिस्सा कौन सँभालता है', '\n'.join(b))


# 10. AI ⊃ ML ⊃ DL ⊃ GenAI
def ai():
    b = []
    c = [(450, 330, 330, 230, 'AI (Artificial Intelligence)', 'कृत्रिम बुद्धि: मशीन में सोचने-समझने की क्षमता', VIO, VIO_L, 140),
         (450, 360, 245, 165, 'ML (Machine Learning)', 'डेटा से ख़ुद सीखना', SKY, SKY_L, 225),
         (450, 390, 165, 108, 'Deep Learning', 'कई परतों वाला न्यूरल नेटवर्क', TEAL, TEAL_L, 310),
         (450, 425, 90, 55, 'Generative AI', '', ROSE, ROSE_L, 430)]
    for cx, cy, rx, ry, n, d, col, l, ty in c:
        b.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{l}" stroke="{col}" stroke-width="3"/>')
        b.append(t(cx, ty, n, 19, 700, col))
        if d: b.append(t(cx, ty + 22, d, 13, 400, MUTED))
    b.append(t(450, 600, 'हर बड़ा घेरा छोटे को अपने अंदर रखता है: जनरेटिव AI ⊂ डीप लर्निंग ⊂ ML ⊂ AI', 16, 600, NAVY))
    page('ai-ml-deep-learning', 900, 670, 'AI, मशीन लर्निंग, डीप लर्निंग और जनरेटिव AI', 'ये चारों आपस में कैसे जुड़े हैं', '\n'.join(b))


# 11. Excel cell references
def excel():
    b = []
    cols = 'ABCD'; x0, y0, cw, ch = 70, 130, 110, 44
    for i, c in enumerate(cols):
        b.append(box(x0 + 50 + i * cw, y0, cw, 34, '#e7e5e4', LINE, 0, 1)); b.append(t(x0 + 50 + i * cw + cw / 2, y0 + 23, c, 16, 700, MUTED))
    for r in range(5):
        y = y0 + 34 + r * ch
        b.append(box(x0, y, 50, ch, '#e7e5e4', LINE, 0, 1)); b.append(t(x0 + 25, y + 28, str(r + 1), 16, 700, MUTED))
        for i in range(4): b.append(box(x0 + 50 + i * cw, y, cw, ch, '#fff', LINE, 0, 1))
    hx, hy = x0 + 50 + 1 * cw, y0 + 34 + 2 * ch
    b.append(f'<rect x="{hx}" y="{hy}" width="{cw}" height="{ch}" fill="{TEAL_L}" stroke="{TEAL}" stroke-width="3"/>'); b.append(t(hx + cw / 2, hy + 28, 'B3', 18, 700, TEAL))
    b.append(t(x0 + 50 + 1 * cw + cw / 2, y0 + 34 + 5 * ch + 30, 'स्तंभ B + पंक्ति 3 = सेल B3', 15, 700, TEAL))
    rx = 600
    refs = [('A1', 'सापेक्ष', 'कॉपी करने पर बदलता है (A1 → A2)', SKY, SKY_L), ('$A$1', 'निरपेक्ष', 'कभी नहीं बदलता · F4 दबाएँ', ROSE, ROSE_L), ('$A1 / A$1', 'मिश्रित', 'केवल स्तंभ या केवल पंक्ति स्थिर', AMBER, AMBER_L)]
    for i, (r, n, d, c, l) in enumerate(refs):
        y = 140 + i * 105
        b.append(box(rx, y, 360, 88, l, c)); b.append(t(rx + 20, y + 36, r, 22, 700, c, 'start', 'font-family="ui-monospace,Consolas,monospace"'))
        b.append(t(rx + 340, y + 36, n, 18, 700, INK, 'end')); b.append(t(rx + 20, y + 68, d, 14, 400, MUTED, 'start'))
    b.append(t(500, 470, 'एक्सेल 2007 से: 1,048,576 पंक्तियाँ × 16,384 स्तंभ (अंतिम स्तंभ XFD)', 16, 600, NAVY))
    page('excel-cell-reference', 1000, 540, 'एक्सेल: सेल का पता और संदर्भ', 'B3 का मतलब, और A1, $A$1, $A1 में अंतर', '\n'.join(b))


# 12. How an LLM predicts the next word
def llm_next():
    b = []
    b.append(box(60, 120, 780, 70, SKY_L, SKY)); b.append(t(450, 152, 'आपने लिखा (प्रॉम्प्ट):', 14, 600, MUTED))
    b.append(t(450, 178, '"उत्तराखंड का राज्य पुष्प ___ है।"', 19, 700, NAVY))
    b.append(arrow(450, 194, 450, 228))
    b.append(box(250, 232, 400, 64, TEAL_L, TEAL)); b.append(t(450, 260, 'LLM (Large Language Model)', 17, 700, TEAL)); b.append(t(450, 283, 'अरबों वाक्यों से सीखा, हर शब्द की संभावना निकालता है', 12, 400, MUTED))
    b.append(arrow(450, 300, 450, 330))
    rows = [('ब्रह्मकमल', 0.86, TEAL), ('बुरांश', 0.08, AMBER), ('फ्योंली', 0.04, SKY), ('कमल', 0.02, MUTED)]
    for i, (w, pr, c) in enumerate(rows):
        y = 345 + i * 46
        b.append(t(250, y + 22, w, 16, 700, INK, 'end'))
        b.append(f'<rect x="265" y="{y+4}" width="{int(480*pr)+4}" height="26" rx="6" fill="{c}" opacity="{1 if i==0 else 0.55}"/>')
        b.append(t(275 + int(480 * pr) + 8, y + 22, f'{int(pr*100)}%', 14, 700, c, 'start'))
    b.append(t(450, 552, 'सबसे ज़्यादा संभावना वाला शब्द चुना जाता है, फिर अगला, फिर अगला: ऐसे पूरा उत्तर बनता है', 15, 700, NAVY))
    b.append(t(450, 578, 'प्रतिशत केवल उदाहरण हैं। मॉडल "सच" नहीं, "संभावना" देखता है, इसलिए कभी-कभी ग़लत उत्तर (हैलुसिनेशन) देता है', 13, 400, ROSE))
    page('llm-next-word', 900, 650, 'LLM अगला शब्द कैसे चुनता है', 'जनरेटिव AI (जैसे ChatGPT) उत्तर कैसे बनाता है: एक आसान उदाहरण', '\n'.join(b))


# 13. IndiaAI Mission: 7 pillars
def indiaai():
    b = []
    b.append(box(200, 112, 500, 76, NAVY, NAVY, 14)); b.append(t(450, 144, 'IndiaAI Mission (मार्च 2024)', 21, 700, '#fff')); b.append(t(450, 172, '₹10,371.92 करोड़ · 5 वर्ष · MeitY', 15, 600, '#ccfbf1'))
    P = [('Compute', 'सस्ते GPU (38,000+)', TEAL, TEAL_L), ('Application Development', 'सरकारी समस्याओं के AI हल', SKY, SKY_L), ('AIKosh', 'डेटासेट का राष्ट्रीय मंच', VIO, VIO_L),
         ('Foundation Models', 'भारतीय LLM (Sarvam, BharatGen)', ROSE, ROSE_L), ('FutureSkills', 'AI की पढ़ाई और कौशल', AMBER, AMBER_L), ('Startup Financing', 'AI स्टार्टअप को पूँजी', TEAL, TEAL_L), ('Safe & Trusted AI', 'सुरक्षित, ज़िम्मेदार AI', MUTED, '#f5f5f4')]
    for i, (n, d, c, l) in enumerate(P):
        col = i % 4 if i < 4 else (i - 4) % 3; row = 0 if i < 4 else 1
        x = 40 + col * 210 + (105 if row == 1 else 0); y = 225 + row * 130
        b.append(box(x, y, 190, 100, l, c)); b.append(f'<circle cx="{x+24}" cy="{y+24}" r="14" fill="{c}"/>'); b.append(t(x + 24, y + 29, str(i + 1), 13, 700, '#fff'))
        b.append(t(x + 100, y + 56, n, 13.5, 700, c)); b.append(t(x + 95, y + 80, d, 12, 400, MUTED))
    b.append(t(450, 510, 'लक्ष्य: "Making AI in India, Making AI Work for India"', 16, 700, NAVY))
    page('indiaai-mission-pillars', 900, 580, 'IndiaAI मिशन के 7 स्तंभ', 'भारत सरकार का AI मिशन: बजट, उद्देश्य और सात हिस्से', '\n'.join(b))


for fn in (block, pyramid, generations, flowchart, os_layers, topologies, osi, url_dns, cloud, ai, excel, llm_next, indiaai):
    fn()
