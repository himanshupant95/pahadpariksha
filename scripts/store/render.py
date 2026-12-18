import pathlib
import subprocess, pathlib, io
F = str(pathlib.Path(__file__).resolve().parents[2] / 'scripts/fonts')
FONTCSS = f'''@font-face{{font-family:NSD;src:url("file://{F}/NotoSansDevanagari-Regular.ttf")}}@font-face{{font-family:NSD;src:url("file://{F}/NotoSansDevanagari-SemiBold.ttf");font-weight:600}}@font-face{{font-family:NSD;src:url("file://{F}/NotoSansDevanagari-Bold.ttf");font-weight:700}}
@font-face{{font-family:NS;src:url("file://{F}/NotoSans-Regular.ttf")}}@font-face{{font-family:NS;src:url("file://{F}/NotoSans-Bold.ttf");font-weight:700}}'''
def to_pdf(html, out):
    p = pathlib.Path(out).with_suffix('.html'); p.write_text(html)
    subprocess.run(['google-chrome','--headless=new','--no-sandbox','--disable-gpu','--allow-file-access-from-files','--no-pdf-header-footer','--virtual-time-budget=8000',f'--print-to-pdf={out}',p.as_uri()],check=True,capture_output=True)
def footer(out, label, skip_first=True):
    from pypdf import PdfReader, PdfWriter
    from reportlab.pdfgen import canvas
    r, w = PdfReader(out), PdfWriter(); N = len(r.pages)
    for i, pg in enumerate(r.pages):
        if not (skip_first and i == 0):
            W = float(pg.mediabox.width); b = io.BytesIO(); c = canvas.Canvas(b, pagesize=(W, float(pg.mediabox.height)))
            c.setFont('Helvetica', 7.5); c.setFillColorRGB(.36,.42,.38); c.drawString(37, 20, label); c.drawRightString(W-37, 20, f'{i+1} / {N}'); c.save(); b.seek(0)
            pg.merge_page(PdfReader(b).pages[0])
        w.add_page(pg)
    w.add_metadata({'/Title': label, '/Author': 'pahadpariksha.in'})
    w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    for pg in w.pages: pg.compress_content_streams()
    w.write(out); return N
