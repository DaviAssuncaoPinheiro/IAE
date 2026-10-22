"""Gera entrega/AgentLab-Apresentacao-AP1.pptx a partir de texto/slides_v2.md e das imagens.

Uso:  python3 entrega/slides_build/build_deck.py

- O texto (etiqueta, título, tópicos, imagem e notas) é lido de texto/slides_v2.md a cada execução,
  sem alterações. Os slides opcionais do fim do arquivo não entram.
- As imagens são lidas por caminho (img/telas, img/modelagem): se as telas mudarem, é só rodar de novo.
- A paleta vem de prototipo/src/index.css (ver brand.py). Fontes: Arial (títulos e texto) e Consolas
  (rótulos), que existem no Windows e no Mac, para o deck abrir igual no PowerPoint do estudante.
- Sistema de layout: Keynote "Basic White/Black" (via @slidev/theme-apple-basic, MIT). Ver
  texto/REFERENCIA_SLIDES.md. Canvas 16:9 de 13,333 x 7,5 pol., margem lateral 0,76 pol.
"""
from __future__ import annotations

import copy
import pathlib
import uuid

from lxml import etree
from PIL import Image, ImageDraw, ImageFilter
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

import brand

HERE = pathlib.Path(__file__).resolve().parent
ENTREGA = HERE.parent
TELAS = ENTREGA / "img" / "telas"
MODEL = ENTREGA / "img" / "modelagem"
OUT = ENTREGA / "AgentLab-Apresentacao-AP1.pptx"
CACHE = HERE / "_cache"
CACHE.mkdir(exist_ok=True)

PAL, PAL_SRC = brand.load()
L, D = PAL["light"], PAL["dark"]

# ---------------------------------------------------------------- tokens
BG = L.get("muted", "F2F4F7")          # fundo dos slides claros
CARD = "FFFFFF"
INK = L["foreground"]
INK2 = L["muted-foreground"]
LINE = L["border"]
PRI = L["primary"]
PRI_SOFT = L["brand-soft"]
PRI_INK = L["brand-ink"]
MARK = L["streak"]                      # marcadores numerados (laranja da sequência)
MARK_SOFT = L["streak-soft"]
TUTOR = L["tutor"]
TUTOR_SOFT = L["tutor-soft"]
OK = L["success"]
OK_SOFT = L["success-soft"]
WARN_SOFT = L.get("hint-2-soft", "FFF2CE")
WARN_INK = L.get("hint-2", "9A5A00")

DBG = D["background"]
DINK = D["foreground"]
DINK2 = D["muted-foreground"]
DPRI = D["primary"]
DCARD = D.get("card", "18191F")
DLINE = "2A2D36"

SANS = "Arial"
MONO = "Consolas"

W, H = 13.333, 7.5
M = 0.76            # margem lateral (px-14)
CW = W - 2 * M      # largura útil
EY_Y, TI_Y, SUB_Y = 0.62, 0.86, 1.58   # sobrelinha, título, linha de apoio
CT = 2.15           # topo do conteúdo
CB = 6.85           # base do conteúdo

TEXT = ENTREGA / "texto" / "slides_v2.md"

# ---------------------------------------------------------------- helpers
def rgb(h):
    return RGBColor.from_string(h)


def I(v):
    return Inches(v)


def shadow(shape, blur=18, dist=6, alpha=14, color="0B0E1C"):
    spPr = shape._element.spPr
    for old in spPr.findall(qn("a:effectLst")):
        spPr.remove(old)
    eff = etree.SubElement(spPr, qn("a:effectLst"))
    sh = etree.SubElement(eff, qn("a:outerShdw"), blurRad=str(int(Pt(blur))), dist=str(int(Pt(dist))),
                          dir="5400000", algn="t", rotWithShape="0")
    c = etree.SubElement(sh, qn("a:srgbClr"), val=color)
    etree.SubElement(c, qn("a:alpha"), val=str(alpha * 1000))


def box(slide, x, y, w, h, fill=None, line=None, lw=0.75, radius=None, kind=None, dash=False, name=None,
        shade=None):
    if kind is None:
        kind = MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE
    s = slide.shapes.add_shape(kind, I(x), I(y), I(w), I(h))
    if radius and kind == MSO_SHAPE.ROUNDED_RECTANGLE:
        s.adjustments[0] = min(0.5, radius / min(w, h))
    if fill:
        s.fill.solid()
        s.fill.fore_color.rgb = rgb(fill)
    else:
        s.fill.background()
    if line:
        s.line.color.rgb = rgb(line)
        s.line.width = Pt(lw)
        if dash:
            s.line.dash_style = 4  # MSO_LINE.DASH
    else:
        s.line.fill.background()
    if shade:
        shadow(s, **shade)
    s.text_frame.text = ""
    if name:
        s.name = name
    return s


def text(slide, x, y, w, h, content, size=16, color=INK, bold=False, font=SANS, align="l", anchor="t",
         spacing=None, after=0, spc=None, italic=False, name=None, shape=None):
    """content: str | [paragraph]; paragraph: str | [run]; run: str | (str, {opts})."""
    if shape is None:
        tb = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    else:
        tb = shape
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = {"t": MSO_ANCHOR.TOP, "m": MSO_ANCHOR.MIDDLE, "b": MSO_ANCHOR.BOTTOM}[anchor]
    paras = content if isinstance(content, list) else [content]
    for i, para in enumerate(paras):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = {"l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "r": PP_ALIGN.RIGHT}[align]
        if spacing:
            p.line_spacing = spacing
        p.space_after = Pt(after if i < len(paras) - 1 else 0)
        runs = para if isinstance(para, list) else [para]
        for r in runs:
            t, o = (r, {}) if isinstance(r, str) else r
            run = p.add_run()
            run.text = t
            f = run.font
            f.name = o.get("font", font)
            f.size = Pt(o.get("size", size))
            f.bold = o.get("bold", bold)
            f.italic = o.get("italic", italic)
            f.color.rgb = rgb(o.get("color", color))
            s = o.get("spc", spc)
            if s is not None:
                run._r.get_or_add_rPr().set("spc", str(int(s * 100)))
            if f.name == MONO:
                rPr = run._r.get_or_add_rPr()
                for tag in ("a:latin", "a:cs"):
                    el = rPr.find(qn(tag))
                    if el is not None:
                        el.set("pitchFamily", "49")
    if name:
        tb.name = name
    return tb


def picture(slide, path, x, y, w=None, h=None, crop=None, name=None):
    pic = slide.shapes.add_picture(str(path), I(x), I(y), I(w) if w else None, I(h) if h else None)
    if crop:
        pic.crop_left, pic.crop_top, pic.crop_right, pic.crop_bottom = crop
    if name:
        pic.name = name
    return pic


def icon(slide, name, color, x, y, size):
    src = HERE / "assets" / "icons" / f"{name}-ink.png"
    dst = CACHE / f"{name}-{color}.png"
    if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
        im = Image.open(src).convert("RGBA")
        solid = Image.new("RGBA", im.size, "#" + color)
        solid.putalpha(im.getchannel("A"))
        solid.save(dst)
    return picture(slide, dst, x, y, size, size, name=f"Ícone {name}")


def icon_badge(slide, name, x, y, d=0.62, fill=PRI_SOFT, color=PRI):
    box(slide, x, y, d, d, fill=fill, radius=0.16)
    icon(slide, name, color, x + d * 0.22, y + d * 0.22, d * 0.56)


def notes(slide, speaker, speech):
    slide.notes_slide.notes_text_frame.text = f"Fala: {speaker}.\n\n{speech}"


def bg(slide, color):
    f = slide.background.fill
    f.solid()
    f.fore_color.rgb = rgb(color)


def shot(name, dark=False):
    if dark:
        p = TELAS / f"{name}-dark.png"
        if p.exists():
            return p
    return TELAS / f"{name}.png"


def img_ratio(path):
    with Image.open(path) as im:
        return im.width / im.height


# ------------------------------------------------------------- recurring elements
def browser(slide, path, x, y, w, dark=False, url="agentlab.app"):
    """Moldura de navegador desenhada com formas. Devolve (ix, iy, iw, ih) da área da imagem."""
    bar = 0.34
    pad = 0.06
    iw = w - 2 * pad
    ih = iw / img_ratio(path)
    h = bar + ih + pad
    frame = box(slide, x, y, w, h, fill=DCARD if dark else CARD, line="2E313B" if dark else "D9DCE3", lw=0.75,
                radius=0.14, shade=dict(blur=30, dist=10, alpha=30 if dark else 16), name="Moldura do navegador")
    dot = "4A4E5A" if dark else "D3D6DD"
    for i in range(3):
        box(slide, x + 0.18 + i * 0.17, y + bar / 2 - 0.05, 0.1, 0.1, fill=dot, kind=MSO_SHAPE.OVAL)
    pw = min(3.2, w * 0.42)
    pill = box(slide, x + (w - pw) / 2, y + 0.075, pw, bar - 0.15, fill="23252D" if dark else "F1F3F7",
               radius=0.09)
    text(slide, 0, 0, 0, 0, url, size=8.5, font=MONO, color=DINK2 if dark else INK2, align="c", anchor="m",
         shape=pill)
    picture(slide, path, x + pad, y + bar, iw, ih, name="Tela do protótipo")
    return x + pad, y + bar, iw, ih


def card(slide, x, y, w, h, fill=CARD, radius=0.16, line=LINE, shade=True):
    return box(slide, x, y, w, h, fill=fill, line=line, lw=0.75, radius=radius,
               shade=dict(blur=14, dist=3, alpha=7) if shade else None, name="Cartão")


# ------------------------------------------------------------- generated backgrounds
def dark_bg_png(variant="cover"):
    path = CACHE / f"bg-{variant}-{DBG}-{PRI}.png"
    if path.exists():
        return path
    w, h = 1920, 1080
    base = Image.new("RGB", (w, h), "#" + DBG)

    def glow(cx, cy, r, color, alpha):
        layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        dr = ImageDraw.Draw(layer)
        c = tuple(int(color[i:i + 2], 16) for i in (0, 2, 4))
        dr.ellipse([cx - r, cy - r * 0.8, cx + r, cy + r * 0.8], fill=c + (alpha,))
        return layer.filter(ImageFilter.GaussianBlur(r * 0.55))

    img = base.convert("RGBA")
    if variant == "cover":
        img = Image.alpha_composite(img, glow(1500, 120, 620, PRI, 120))
        img = Image.alpha_composite(img, glow(260, 1100, 520, TUTOR, 70))
    else:
        img = Image.alpha_composite(img, glow(1750, 980, 640, PRI, 95))
        img = Image.alpha_composite(img, glow(80, -60, 420, TUTOR, 45))
    # grade de pontos (DotPattern do protótipo), mais forte no canto superior esquerdo
    dots = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    step = 30
    for yy in range(step // 2, h, step):
        for xx in range(step // 2, w, step):
            fade = max(0.0, 1 - ((xx / w) ** 2 + (yy / h) ** 2) ** 0.5 / 1.05)
            a = int(46 * fade)
            if a > 2:
                dd.ellipse([xx - 1.4, yy - 1.4, xx + 1.4, yy + 1.4], fill=(255, 255, 255, a))
    img = Image.alpha_composite(img, dots)
    img.convert("RGB").save(path, quality=92)
    return path


def dark_slide(prs, variant="cover"):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg(s, DBG)
    picture(s, dark_bg_png(variant), 0, 0, W, H, name="Fundo")
    return s


def light_slide(prs):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg(s, BG)
    return s


# ------------------------------------------------------------- theme + sections
def apply_theme(prs):
    master = prs.slide_masters[0]
    theme_part = None
    for rel in master.part.rels.values():
        if rel.reltype.endswith("/theme"):
            theme_part = rel.target_part
    root = etree.fromstring(theme_part.blob)
    ns = {"a": "http://schemas.openxmlformats.org/drawingml/2006/main"}
    root.set("name", "AgentLab")
    cs = root.find(".//a:clrScheme", ns)
    cs.set("name", "AgentLab")
    colors = {"dk1": INK, "lt1": "FFFFFF", "dk2": DBG, "lt2": BG, "accent1": PRI, "accent2": MARK,
              "accent3": TUTOR, "accent4": OK, "accent5": L.get("hint-1", "0074A6"), "accent6": L.get("hint-3", "C61E58"),
              "hlink": PRI, "folHlink": TUTOR}
    for k, v in colors.items():
        el = cs.find(f"a:{k}", ns)
        for c in list(el):
            el.remove(c)
        etree.SubElement(el, qn("a:srgbClr"), val=v)
    fs = root.find(".//a:fontScheme", ns)
    fs.set("name", "AgentLab")
    for tag in ("a:majorFont", "a:minorFont"):
        fs.find(tag, ns).find("a:latin", ns).set("typeface", SANS)
    theme_part._blob = etree.tostring(root, xml_declaration=True, encoding="UTF-8", standalone=True)


def add_sections(prs, sections):
    """sections: [(nome, [índices de slide])]. Grava p14:sectionLst (seções no PowerPoint)."""
    pres = prs.part._element
    ids = [s.get("id") for s in pres.find(qn("p:sldIdLst"))]
    P14 = "http://schemas.microsoft.com/office/powerpoint/2010/main"
    ext_lst = pres.find(qn("p:extLst"))
    if ext_lst is None:
        ext_lst = etree.SubElement(pres, qn("p:extLst"))
    ext = etree.SubElement(ext_lst, qn("p:ext"), uri="{521415D9-36F7-43E2-AB2F-B90AF26B5E84}")
    sl = etree.SubElement(ext, f"{{{P14}}}sectionLst", nsmap={"p14": P14})
    for name, idxs in sections:
        sec = etree.SubElement(sl, f"{{{P14}}}section", name=name, id="{" + str(uuid.uuid4()).upper() + "}")
        lst = etree.SubElement(sec, f"{{{P14}}}sldIdLst")
        for i in idxs:
            etree.SubElement(lst, f"{{{P14}}}sldId", id=ids[i])


# ================================================================= texto (slides_v2.md)
def parse_slides(path=TEXT):
    """Lê os blocos '## Slide N' (para no primeiro '---' depois deles, antes dos opcionais)."""
    import re
    raw = path.read_text(encoding="utf-8")
    body = raw.split("## Slide 1", 1)[1]
    body = "## Slide 1" + body.split("\n---", 1)[0]
    slides = []
    for blk in re.split(r"\n(?=## Slide \d+)", body.strip()):
        num = int(re.match(r"## Slide (\d+)", blk).group(1))
        d = {"num": num, "topics": []}
        cur = None
        for line in blk.splitlines()[1:]:
            m = re.match(r"- (Tipo|Etiqueta|Título|Tópicos|Imagem|Notas):\s*(.*)$", line)
            if m:
                cur = m.group(1)
                val = m.group(2).strip()
                if cur == "Tópicos":
                    continue
                d[cur] = "" if val.startswith("(nenhum") else val
            elif cur == "Tópicos" and line.strip().startswith("- "):
                d["topics"].append(line.strip()[2:].strip())
        img = d.get("Imagem", "")
        d["img"] = None if not img or img.startswith("nenhuma") else ENTREGA / "img" / img.split()[0]
        slides.append(d)
    return slides


def put_notes(slide, d):
    """Notas exatamente como no arquivo; só quebra a linha depois de 'Fala: Nome.'"""
    import re
    n = d.get("Notas", "")
    m = re.match(r"(Fala: [^.]+\.)\s*(.*)$", n, re.S)
    slide.notes_slide.notes_text_frame.text = f"{m.group(1)}\n\n{m.group(2)}" if m else n


# ================================================================= medida de texto
def _font_file(bold):
    for c in (["/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf",
               "/Library/Fonts/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"] if bold else
              ["/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", "C:/Windows/Fonts/arial.ttf",
               "/Library/Fonts/Arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf"]):
        if pathlib.Path(c).exists():
            return c
    return None


def text_w(t, size, bold=False):
    """Largura em polegadas de uma linha em Arial (Liberation Sans tem as mesmas métricas)."""
    from PIL import ImageFont
    f = _font_file(bold)
    if not f:
        return len(t) * size * (0.58 if bold else 0.53) / 72
    font = ImageFont.truetype(f, 200)
    return font.getlength(t) / 200 * size / 72


def fit_size(lines, width, start, floor, bold=False):
    size = start
    while size > floor and max(text_w(t, size, bold) for t in lines) > width:
        size -= 1
    return size


# ================================================================= layouts
PROFILE = {"Aluno": PRI, "Professor": TUTOR}
ICONS = {  # um ícone por tópico (escolha visual; o texto vem do arquivo)
    2: ["graduation-cap", "circle-help", "book-x"],
    3: ["trending-up", "school", "compass"],
    4: ["lightbulb", "laptop", "puzzle"],
    5: ["graduation-cap", "presentation", "users"],
    6: ["hammer", "lightbulb", "layout-dashboard"],
    7: ["notebook-pen", "code-xml", "list-checks"],
    8: ["hammer", "anchor", "layers"],
    9: ["message-square-quote", "pyramid", "globe"],
    10: ["log-in", "graduation-cap", "presentation"],
    11: ["languages", "shield-check", "gauge"],
    27: ["users", "plug", "messages-square"],
}
TITLE_PT = 44


def page_no(slide, n, dark=False):
    text(slide, W - M - 1.0, 7.0, 1.0, 0.25, f"{n}", size=10, font=MONO, color=DINK2 if dark else "A3A7B3",
         align="r", name="Número")


def eyebrow(slide, label, x, y, dark=False, w=8):
    text(slide, x, y, w, 0.28, label.upper(), size=11, font=MONO, bold=True, color=DPRI if dark else PRI,
         spc=1.5, name="Etiqueta")


def chip(slide, label, x, y):
    color = PROFILE.get(label, PRI)
    w = text_w(label.upper(), 11, True) * 1.25 + 0.5
    c = box(slide, x, y, w, 0.4, fill=color, radius=0.2, name="Perfil")
    text(slide, 0, 0, 0, 0, label.upper(), size=11, font=MONO, bold=True, color="FFFFFF", align="c",
         anchor="m", shape=c, spc=1.2)
    return w


def topic_rows(slide, topics, icons, x, y, w, size, row_h, dark=False, badge=0.7):
    for k, t in enumerate(topics):
        ry = y + k * row_h
        if icons:
            icon_badge(slide, icons[k], x, ry, badge, fill=DLINE if dark else PRI_SOFT,
                       color=DPRI if dark else PRI)
            tx = x + badge + 0.35
        else:
            tx = x
        text(slide, tx, ry, w - (tx - x), badge, t, size=size, color=DINK if dark else INK, anchor="m",
             name=f"Tópico {k + 1}")


def l_cover(prs, d):
    s = dark_slide(prs, "cover")
    sub, names, course = (d["topics"] + ["", "", ""])[:3]
    picture(s, HERE / "assets" / "logo-mark.png", M, 1.75, 0.66, 0.66, name="Marca AgentLab")
    text(s, M, 2.6, 6.3, 1.2, d["Título"], size=72, bold=True, color=DINK, spc=-2, name="Título")
    text(s, M, 3.85, 5.6, 1.0, sub, size=24, color=DINK2, spacing=1.05)
    text(s, M, 5.75, 6.0, 0.8, [[(names, {"bold": True, "color": DINK})], course], size=14, color=DINK2,
         after=4)
    if d["img"]:
        browser(s, d["img"], 7.35, 2.05, 5.22, dark=True, url="agentlab.app")
    return s


def l_content(prs, d):
    s = light_slide(prs)
    eyebrow(s, d.get("Etiqueta", ""), M, EY_Y)
    text(s, M, TI_Y, CW, 0.85, d["Título"], size=TITLE_PT, bold=True, spc=-1, name="Título")
    icons = ICONS.get(d["num"])
    topics = d["topics"][:3]
    if d["img"]:
        # tópicos em cima, tela "subindo" da borda inferior
        avail = CW - 0.85
        size = fit_size(topics, avail, 22, 18)
        topic_rows(s, topics, icons, M, 2.05, CW, size, 0.66, badge=0.5)
        bw = 10.2
        bx = (W - bw) / 2
        by = 4.25
        bar, pad = 0.34, 0.07
        iw = bw - 2 * pad
        ih = iw / img_ratio(d["img"])
        visible = H - (by + bar)
        box(s, bx, by, bw, H - by + 0.4, fill=CARD, line="D9DCE3", radius=0.14,
            shade=dict(blur=30, dist=8, alpha=16), name="Moldura do navegador")
        for i in range(3):
            box(s, bx + 0.18 + i * 0.17, by + bar / 2 - 0.05, 0.1, 0.1, fill="D3D6DD", kind=MSO_SHAPE.OVAL)
        pill = box(s, bx + (bw - 3.0) / 2, by + 0.075, 3.0, bar - 0.15, fill="F1F3F7", radius=0.09)
        text(s, 0, 0, 0, 0, "agentlab.app", size=8.5, font=MONO, color=INK2, align="c", anchor="m", shape=pill)
        picture(s, d["img"], bx + pad, by + bar, iw, visible, crop=(0, 0, 0, 1 - visible / ih),
                name="Tela do protótipo")
    else:
        avail = CW - 1.05
        size = fit_size(topics, avail, 28, 20)
        row_h = 1.12
        block = (len(topics) - 1) * row_h + 0.7
        y0 = 2.0 + (6.85 - 2.0 - block) / 2
        topic_rows(s, topics, icons, M, y0, CW, size, row_h)
        page_no(s, d["num"])
        return s
    page_no(s, d["num"])
    return s


def l_diagram(prs, d):
    s = light_slide(prs)
    lw = 3.25
    eyebrow(s, d.get("Etiqueta", ""), M, EY_Y, w=lw + 0.5)
    text(s, M, 1.0, lw, 2.0, d["Título"], size=38, bold=True, spc=-1, spacing=0.95, name="Título")
    if d["topics"]:
        text(s, M, 3.05, lw, 1.6, d["topics"][0], size=18, color=INK2, spacing=1.1, name="Frase")
    cx = M + lw + 0.35
    cy, cw, ch = 0.5, W - 0.5 - cx, 6.45
    card(s, cx, cy, cw, ch, radius=0.18)
    img = d["img"]
    with Image.open(img) as im:
        from PIL import ImageOps
        g = im.convert("L")
        bb = ImageOps.invert(g).getbbox() or (0, 0, im.width, im.height)
        iwp, ihp = im.size
    l, t, r, b = max(0, bb[0] - 20), max(0, bb[1] - 20), min(iwp, bb[2] + 20), min(ihp, bb[3] + 20)
    ratio = (r - l) / (b - t)
    pad = 0.22
    iw, ih = cw - 2 * pad, (cw - 2 * pad) / ratio
    if ih > ch - 2 * pad:
        ih = ch - 2 * pad
        iw = ih * ratio
    picture(s, img, cx + (cw - iw) / 2, cy + (ch - ih) / 2, iw, ih,
            crop=(l / iwp, t / ihp, 1 - r / iwp, 1 - b / ihp), name="Diagrama")
    page_no(s, d["num"])
    return s


def l_section(prs, d):
    s = dark_slide(prs, "section")
    chip(s, d.get("Etiqueta", ""), M, 2.75)
    text(s, M, 3.35, CW, 1.4, d["Título"], size=54, bold=True, color=DINK, spc=-1.5, name="Título")
    page_no(s, d["num"], dark=True)
    return s


def l_screen(prs, d):
    s = light_slide(prs)
    bw = 9.95
    bx = W - 0.45 - bw
    bar, pad = 0.34, 0.06
    fh = bar + (bw - 2 * pad) / img_ratio(d["img"]) + pad
    by = (H - fh) / 2
    sx = 0.6
    lw = bx - sx - 0.25
    chip(s, d.get("Etiqueta", ""), sx, by + 0.05)
    size = 28
    while size > 22 and max(text_w(wd, size, True) for wd in d["Título"].split()) > lw:
        size -= 1
    text(s, sx, by + 0.7, lw, 2.4, d["Título"], size=size, bold=True, spc=-0.6, spacing=0.95, name="Título")
    browser(s, d["img"], bx, by, bw, url="agentlab.app")
    text(s, sx, 7.0, 1.0, 0.25, str(d["num"]), size=10, font=MONO, color="A3A7B3", name="Número")
    return s


def l_closing(prs, d):
    s = dark_slide(prs, "section")
    lw = 6.6
    text(s, M, 0.9, lw, 1.6, d["Título"], size=TITLE_PT, bold=True, color=DINK, spc=-1, spacing=0.95,
         name="Título")
    topics = d["topics"][:3]
    size = fit_size(topics, lw - 1.05, 24, 18)
    topic_rows(s, topics, ICONS.get(d["num"]), M, 3.05, lw, size, 1.05, dark=True)
    if d["img"]:
        browser(s, d["img"], 7.75, 2.2, W - M - 7.75, dark=True, url="agentlab.app")
    page_no(s, d["num"], dark=True)
    return s


LAYOUTS = {"capa": l_cover, "conteúdo": l_content, "diagrama": l_diagram, "seção": l_section,
           "tela": l_screen, "encerramento": l_closing}


def build():
    prs = Presentation()
    prs.slide_width, prs.slide_height = I(W), I(H)
    apply_theme(prs)
    prs.core_properties.title = "AgentLab"
    prs.core_properties.author = "Davi Guilherme, Rafael Santos e Pedro Yutaro"
    prs.core_properties.subject = "Informática Aplicada à Educação I"
    data = parse_slides()
    groups, cur = [], None
    for i, d in enumerate(data):
        kind = d.get("Tipo", "conteúdo")
        s = LAYOUTS[kind](prs, d)
        put_notes(s, d)
        name = {"capa": "Abertura", "seção": d.get("Título"), "encerramento": "Encerramento"}.get(kind)
        if name or cur is None:
            cur = (name or "Problema e proposta", [])
            groups.append(cur)
        elif kind == "diagrama" or kind == "conteúdo":
            if groups[-1][0] in ("Abertura",):
                cur = ("Problema e proposta", [])
                groups.append(cur)
        cur[1].append(i)
    add_sections(prs, groups)
    prs.save(OUT)
    print(f"ok: {OUT}  ({len(prs.slides)} slides; paleta: {PAL_SRC})")


if __name__ == "__main__":
    build()
