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
DLINE = D.get("line", "3A2F28")

SANS = "Arial"
HEAD = "Arial Rounded MT Bold"   # vem com o Office (Windows) e com o macOS
MONO = HEAD

W, H = 13.333, 7.5
M = 0.76            # margem lateral (px-14)
CW = W - 2 * M      # largura útil
EY_Y, TI_Y, SUB_Y = 0.62, 0.86, 1.58   # sobrelinha, título, linha de apoio
CT = 2.15           # topo do conteúdo
CB = 6.85           # base do conteúdo

TEXT = ENTREGA / "texto" / "slides_v3.md"

# ---------------------------------------------------------------- helpers
def rgb(h):
    return RGBColor.from_string(h)


def I(v):
    return Inches(v)


def shadow(shape, blur=18, dist=6, alpha=14, color="4A2E1A"):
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
            fname, fsize, fbold = o.get("font", font), o.get("size", size), o.get("bold", bold)
            if fname == SANS and fbold and fsize >= 20:
                fname = HEAD          # títulos e destaques na fonte arredondada
            if fname == HEAD:
                fbold = False         # a face já é negrito
            f.name = fname
            f.size = Pt(fsize)
            f.bold = fbold
            f.italic = o.get("italic", italic)
            f.color.rgb = rgb(o.get("color", color))
            s = o.get("spc", spc)
            if s is not None:
                run._r.get_or_add_rPr().set("spc", str(int(s * 100)))
            if f.name == "Consolas":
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
    frame = box(slide, x, y, w, h, fill=DCARD if dark else CARD, line="3A2F28" if dark else "E6DCCF", lw=0.75,
                radius=0.14, shade=dict(blur=30, dist=10, alpha=30 if dark else 16), name="Moldura do navegador")
    dot = "54483E" if dark else "DCCFC0"
    for i in range(3):
        box(slide, x + 0.18 + i * 0.17, y + bar / 2 - 0.05, 0.1, 0.1, fill=dot, kind=MSO_SHAPE.OVAL)
    pw = min(3.2, w * 0.42)
    pill = box(slide, x + (w - pw) / 2, y + 0.075, pw, bar - 0.15, fill="1A1512" if dark else "F4EDE4",
               radius=0.09)
    text(slide, 0, 0, 0, 0, url, size=8.5, font=MONO, color=DINK2 if dark else INK2, align="c", anchor="m",
         shape=pill)
    picture(slide, path, x + pad, y + bar, iw, ih, name="Tela do protótipo")
    return x + pad, y + bar, iw, ih


def card(slide, x, y, w, h, fill=CARD, radius=0.24, line=LINE, shade=True):
    return box(slide, x, y, w, h, fill=fill, line=line, lw=0.75, radius=radius,
               shade=dict(blur=14, dist=3, alpha=7) if shade else None, name="Cartão")


# ------------------------------------------------------------- generated backgrounds
def dark_bg_png(variant="cover"):
    path = CACHE / f"bg2-{variant}-{DBG}-{PRI}.png"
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
        img = Image.alpha_composite(img, glow(1500, 120, 620, PRI, 95))
        img = Image.alpha_composite(img, glow(260, 1100, 520, L.get("butter-strong", "EFBF43"), 45))
    else:
        img = Image.alpha_composite(img, glow(1750, 980, 640, PRI, 80))
        img = Image.alpha_composite(img, glow(80, -60, 420, OK, 45))
    # grade de pontos (DotPattern do protótipo), mais forte no canto superior esquerdo
    dots = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dots)
    step = 30
    for yy in range(step // 2, h, step):
        for xx in range(step // 2, w, step):
            fade = max(0.0, 1 - ((xx / w) ** 2 + (yy / h) ** 2) ** 0.5 / 1.05)
            a = int(46 * fade)
            if a > 2:
                dd.ellipse([xx - 1.4, yy - 1.4, xx + 1.4, yy + 1.4], fill=(255, 236, 214, a))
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


# ================================================================= texto (slides_v3.md)
import re
import unicodedata


def norm(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower().strip()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def parse_slides(path=TEXT):
    """Lê os blocos '## Slide N' até o primeiro '---' depois deles."""
    raw = path.read_text(encoding="utf-8")
    body = "## Slide 1" + raw.split("## Slide 1", 1)[1].split("\n---", 1)[0]
    slides = []
    for blk in re.split(r"\n(?=## Slide \d+)", body.strip()):
        d = {"num": int(re.match(r"## Slide (\d+)", blk).group(1)), "topics": []}
        cur = None
        for line in blk.splitlines()[1:]:
            m = re.match(r"- (Tipo|Layout sugerido|Etiqueta|Título|Subtítulo|Tópicos|Fonte|Imagem|Notas):\s*(.*)$", line)
            if m:
                cur, val = m.group(1), m.group(2).strip()
                if cur != "Tópicos":
                    d[cur] = "" if val.startswith("(nenhum") else val
            elif cur == "Tópicos" and line.strip().startswith("- "):
                d["topics"].append(line.strip()[2:].strip())
        d["imgs"] = [ENTREGA / "img" / p for p in re.findall(r"((?:telas|modelagem)/[\w.-]+\.png)", d.get("Imagem", ""))]
        d["img"] = d["imgs"][0] if d["imgs"] else None
        d["layout"] = norm(d.get("Layout sugerido") or d.get("Tipo"))
        slides.append(d)
    return slides


def put_notes(slide, d):
    n = d.get("Notas", "")
    m = re.match(r"(Fala: [^.]+\.)\s*(.*)$", n, re.S)
    slide.notes_slide.notes_text_frame.text = f"{m.group(1)}\n\n{m.group(2)}" if m else n


def split_label(t):
    if ": " in t:
        a, b = t.split(": ", 1)
        return a, b
    return None, t


# ================================================================= medida de texto
def _font_file(bold):
    cands = (["/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "C:/Windows/Fonts/arialbd.ttf",
              "/Library/Fonts/Arial Bold.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"] if bold else
             ["/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf", "C:/Windows/Fonts/arial.ttf",
              "/Library/Fonts/Arial.ttf", "/System/Library/Fonts/Supplemental/Arial.ttf"])
    return next((c for c in cands if pathlib.Path(c).exists()), None)


def text_w(t, size, bold=False):
    from PIL import ImageFont
    f = _font_file(bold)
    if not f:
        return len(t) * size * (0.58 if bold else 0.53) / 72
    k = 1.08 if bold else 1.0   # Arial Rounded MT Bold é um pouco mais larga que Arial Bold
    return ImageFont.truetype(f, 200).getlength(t) / 200 * size / 72 * k


def fit_size(lines, width, start, floor, bold=False):
    size = start
    while size > floor and max(text_w(t, size, bold) for t in lines) > width:
        size -= 1
    return size


# ================================================================= imagens geradas (gradientes, perspectiva)
def gradient_png(name, c1, c2, dots=True):
    path = CACHE / f"grad-{name}-{c1}-{c2}.png"
    if path.exists():
        return path
    import numpy as np
    w, h = 1920, 1080
    a = np.array([int(c1[i:i + 2], 16) for i in (0, 2, 4)], float)
    b = np.array([int(c2[i:i + 2], 16) for i in (0, 2, 4)], float)
    yy, xx = np.mgrid[0:h, 0:w]
    t = np.clip((xx / w * 0.65 + yy / h * 0.35), 0, 1)[..., None]
    img = Image.fromarray((a * (1 - t) + b * t).astype("uint8"), "RGB").convert("RGBA")
    if dots:
        layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        dr = ImageDraw.Draw(layer)
        for y in range(15, h, 30):
            for x in range(15, w, 30):
                dr.ellipse([x - 1.3, y - 1.3, x + 1.3, y + 1.3], fill=(255, 255, 255, 60))
        img = Image.alpha_composite(img, layer)
    img.convert("RGB").save(path, quality=92)
    return path


def framed_png(src, dark=False, width=2000):
    """Tela dentro de uma moldura de navegador, como PNG (para perspectiva e sobreposição)."""
    sc = Image.open(src).convert("RGB")
    pad, bar, r = 14, 72, 44
    iw = width - 2 * pad
    ih = round(iw * sc.height / sc.width)
    h = bar + ih + pad
    frame = Image.new("RGBA", (width, h), (0, 0, 0, 0))
    mask = Image.new("L", (width, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, width - 1, h - 1], r, fill=255)
    base = Image.new("RGBA", (width, h), "#" + (DCARD if dark else "FFFFFF"))
    dr = ImageDraw.Draw(base)
    dot = "#54483E" if dark else "#DCCFC0"
    for i in range(3):
        dr.ellipse([36 + i * 36, bar / 2 - 10, 56 + i * 36, bar / 2 + 10], fill=dot)
    pw = int(width * 0.36)
    dr.rounded_rectangle([(width - pw) / 2, 16, (width + pw) / 2, bar - 16], 18,
                         fill="#1A1512" if dark else "#F4EDE4")
    base.paste(sc.resize((iw, ih), Image.LANCZOS), (pad, bar))
    dr.rounded_rectangle([0, 0, width - 1, h - 1], r, outline="#3A2F28" if dark else "#E6DCCF", width=3)
    frame.paste(base, (0, 0), mask)
    return frame


def perspective_png(src, side="left", dark=False):
    """Moldura em perspectiva (gira em torno do eixo vertical) com sombra. side: lado que fica mais perto."""
    import numpy as np
    key = f"persp-{pathlib.Path(src).stem}-{side}-{int(dark)}-{int(pathlib.Path(src).stat().st_mtime)}.png"
    path = CACHE / key
    if path.exists():
        return path
    im = framed_png(src, dark)
    w, h = im.size
    k = 0.085  # quanto o lado distante encolhe
    far_x = w * 0.90
    if side == "left":
        dst = [(0, 0), (far_x, h * k), (far_x, h * (1 - k)), (0, h)]
    else:
        dst = [(w - far_x, h * k), (w, 0), (w, h), (w - far_x, h * (1 - k))]
    src_pts = [(0, 0), (w, 0), (w, h), (0, h)]
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src_pts):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    coeffs = np.linalg.solve(np.array(A, float), np.array(B, float))
    m = 120
    warped = im.transform((w, h), Image.PERSPECTIVE, tuple(coeffs), Image.BICUBIC)
    canvas = Image.new("RGBA", (w + 2 * m, h + 2 * m), (0, 0, 0, 0))
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(x + m, y + m + 45) for x, y in dst], fill=(60, 35, 15, 80))
    sh = sh.filter(ImageFilter.GaussianBlur(40))
    canvas = Image.alpha_composite(canvas, sh)
    canvas.alpha_composite(warped, (m, m))
    canvas.save(path)
    return path


def crop_png(src, box, name):
    path = CACHE / f"crop-{name}-{int(pathlib.Path(src).stat().st_mtime)}.png"
    with Image.open(src) as im:
        W0, H0 = im.size
        x, y, w, h = box
        c = im.crop((int(x * W0), int(y * H0), int((x + w) * W0), int((y + h) * H0)))
        c.save(path)
        return path, c.width / c.height


# ================================================================= peças comuns
PROFILE = {"Aluno": PRI, "Professor": OK}
ICONS = {
    4: ["lightbulb", "laptop", "puzzle"],
    5: ["graduation-cap", "presentation", "users"],
    7: ["hammer", "anchor", "layers"],
    8: ["message-square-quote", "pyramid", "globe"],
    9: ["graduation-cap", "presentation", "shield-check"],
    23: ["users", "gauge", "messages-square"],
}
# detalhe ampliado (x, y, largura, altura relativos à imagem)
DETAIL = {
    "03-modulo": (0.215, 0.468, 0.30, 0.115),   # palavra sublinhada "tokens" (glossário)
    "10-painel": (0.65, 0.375, 0.325, 0.6),     # onde a turma mais erra
    "der": (0.295, 0.625, 0.25, 0.205),         # ENTREGA e ligações
}


def page_no(slide, n, dark=False, x=None):
    text(slide, W - M - 1.0 if x is None else x, 7.0, 1.0, 0.25, f"{n}", size=10, font=MONO,
         color="8C7B6C" if dark else "B6A796", align="l" if x is not None else "r", name="Número")


def eyebrow(slide, label, x, y, color=PRI, w=8):
    if label:
        text(slide, x, y, w, 0.28, label.upper(), size=11, font=MONO, bold=True, color=color, spc=1.5,
             name="Etiqueta")


def chip(slide, label, x, y, fill=None, color="FFFFFF", h=0.4):
    fill = fill or PROFILE.get(label, PRI)
    w = text_w(label.upper(), 11, True) * 1.25 + 0.5
    c = box(slide, x, y, w, h, fill=fill, radius=h / 2, name="Perfil")
    text(slide, 0, 0, 0, 0, label.upper(), size=11, font=HEAD, color=color, align="c", anchor="m",
         shape=c, spc=1.2)
    return w


def title(slide, t, x=M, y=TI_Y, w=CW, h=0.85, size=40, color=INK, **kw):
    return text(slide, x, y, w, h, t, size=size, bold=True, color=color, spc=-1, name="Título", **kw)


def subtitle(slide, d, dark=False):
    if d.get("Subtítulo"):
        text(slide, M, 1.66, CW, 0.42, d["Subtítulo"], size=20, color=DINK2 if dark else INK2, name="Subtítulo")


DARK_LAYOUTS = {"capa", "3-passos", "tela-cheia", "encerramento"}


def source_line(slide, d):
    """Linha de fonte no rodapé, para qualquer slide com '- Fonte:' no texto."""
    src = d.get("Fonte")
    if not src:
        return
    dark = d["layout"] in DARK_LAYOUTS
    color = DINK2 if dark else INK2
    label = "Fontes: " if " · " in src else "Fonte: "
    text(slide, M, 6.93, CW - 1.3, 0.3, [[(label, {"bold": True}), src]], size=11, color=color, name="Fonte")


def solid_slide(prs, color):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg(s, color)
    return s


def image_slide(prs, png):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    bg(s, DBG)
    picture(s, png, 0, 0, W, H, name="Fundo")
    return s


def frame_shapes(slide, path, x, y, w, dark=False, h_max=None):
    """Moldura de navegador com formas; recorta a imagem embaixo se passar de h_max (sangria)."""
    bar, pad = 0.34, 0.06
    iw = w - 2 * pad
    ih = iw / img_ratio(path)
    vis = ih if h_max is None else min(ih, h_max - bar)
    fh = bar + vis + (pad if h_max is None or vis == ih else 0.5)
    box(slide, x, y, w, fh, fill=DCARD if dark else CARD, line="3A2F28" if dark else "E6DCCF", radius=0.2,
        shade=dict(blur=30, dist=10, alpha=30 if dark else 14), name="Moldura do navegador")
    for i in range(3):
        box(slide, x + 0.18 + i * 0.17, y + bar / 2 - 0.05, 0.1, 0.1, fill="54483E" if dark else "DCCFC0",
            kind=MSO_SHAPE.OVAL)
    pw = min(3.0, w * 0.36)
    pill = box(slide, x + (w - pw) / 2, y + 0.075, pw, bar - 0.15, fill="1A1512" if dark else "F4EDE4",
               radius=0.09)
    text(slide, 0, 0, 0, 0, "agentlab.app", size=8.5, font=MONO, color=DINK2 if dark else INK2, align="c",
         anchor="m", shape=pill)
    crop = None if vis == ih else (0, 0, 0, 1 - vis / ih)
    picture(slide, path, x + pad, y + bar, iw, vis, crop=crop, name="Tela do protótipo")
    return x + pad, y + bar, iw, ih


def line(slide, x1, y1, x2, y2, color, width=1.5):
    from pptx.enum.shapes import MSO_CONNECTOR
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, I(x1), I(y1), I(x2), I(y2))
    c.line.color.rgb = rgb(color)
    c.line.width = Pt(width)
    return c


def detail_zoom(slide, path, rect, crop_box, key, cx, cy, cw, dark=False):
    """Destaca crop_box na imagem (rect = área da imagem) e mostra o recorte ampliado no cartão em (cx, cy)."""
    ix, iy, iw, ih = rect
    fx, fy, fw, fh = crop_box
    hx, hy, hw, hh = ix + fx * iw, iy + fy * ih, fw * iw, fh * ih
    png, ratio = crop_png(path, crop_box, key)
    ch = cw / ratio
    pad = 0.1
    # ligações (desenhadas antes, ficam por baixo)
    line(slide, hx + hw, hy, cx, cy, PRI, 1.25)
    line(slide, hx + hw, hy + hh, cx, cy + ch + 2 * pad, PRI, 1.25)
    box(slide, hx, hy, hw, hh, line=PRI, lw=2.25, radius=0.05, name="Área ampliada")
    box(slide, cx, cy, cw + 2 * pad, ch + 2 * pad, fill=DCARD if dark else CARD, line=PRI, lw=2.25,
        radius=0.12, shade=dict(blur=26, dist=8, alpha=22), name="Detalhe")
    picture(slide, png, cx + pad, cy + pad, cw, ch, name="Detalhe ampliado")
    return ch + 2 * pad


# ================================================================= layouts
def l_capa(prs, d):
    s = dark_slide(prs, "cover")
    sub, names, course = (d["topics"] + ["", "", ""])[:3]
    picture(s, HERE / "assets" / "logo-mark.png", M, 1.7, 0.66, 0.66, name="Marca AgentLab")
    title(s, d["Título"], M, 2.55, 6.3, 1.2, size=76, color=DINK)
    text(s, M, 3.85, 5.5, 1.0, sub, size=24, color=DINK2, spacing=1.05)
    text(s, M, 5.75, 6.0, 0.8, [[(names, {"bold": True, "color": DINK})], course], size=14, color=DINK2, after=4)
    if d["img"]:
        frame_shapes(s, d["img"], 7.45, 2.1, 5.12, dark=True)
    return s


def l_citacao(prs, d):
    s = solid_slide(prs, BG)
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"], size=28, h=0.5)
    q, rest = d["topics"][0], d["topics"][1:]
    text(s, M - 0.1, 1.55, 1.6, 1.8, "\u201C", size=200, bold=True, color=PRI, name="Aspas")
    size = 40
    while size > 30 and text_w(q, size, True) > 2 * 10.3:
        size -= 1
    text(s, M + 1.35, 2.2, 10.4, 2.0, q, size=size, bold=True, spc=-0.8, spacing=1.0, name="Citação")
    y = 4.75
    box(s, M + 1.35, y - 0.25, 10.4, 0.015, fill=LINE)
    for k, t in enumerate(rest):
        text(s, M + 1.35, y + k * 0.62, 10.4, 0.5, t, size=22, color=INK2, anchor="m", name=f"Tópico {k + 2}")
    page_no(s, d["num"])
    return s


def l_numero(prs, d):
    s = image_slide(prs, gradient_png("num", L.get("brand-mid", "FFE5D2"), L.get("butter", "FFF1C2"), dots=True))
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"])
    subtitle(s, d, dark=False)
    items = [split_label(t) for t in d["topics"][:3]]
    n = len(items)
    gap = 0.5
    colw = (CW - gap * (n - 1)) / n
    bigs = []
    for lab, _ in items:
        m = re.match(r"^(\D*?)\s*(\d.*)$", lab or "")
        bigs.append((m.group(1).strip(), m.group(2)) if m else ("", lab or ""))
    size = fit_size([b for _, b in bigs], colw - 0.1, 120, 60, bold=True)
    for k, ((pre, big), (_, cap)) in enumerate(zip(bigs, items)):
        x = M + k * (colw + gap)
        if pre:
            text(s, x, 2.95, colw, 0.5, pre, size=24, bold=True, color=PRI, name="Prefixo")
        text(s, x, 3.35, colw, size / 72 * 1.25, big, size=size, bold=True, color=PRI_INK, spc=-3,
             name="Número grande")
        text(s, x, 3.45 + size / 72 * 1.2, colw - 0.2, 1.4, cap, size=22, color=INK, spacing=1.1,
             name="Legenda")
        if k:
            box(s, x - gap / 2, 3.0, 0.015, 3.5, fill=L.get("peach-mid", "FFCAA5"))
    page_no(s, d["num"])
    return s


def l_comparacao(prs, d):
    s = solid_slide(prs, BG)
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"])
    subtitle(s, d, dark=False)
    items = [split_label(t) for t in d["topics"]]
    left, right = items[:-1], items[-1]
    lw = 6.0
    y0, gap = 2.25, 0.3
    ch = (4.5 - gap * (len(left) - 1)) / len(left)
    icons = ICONS.get(d["num"], [])
    for k, (lab, rest) in enumerate(left):
        y = y0 + k * (ch + gap)
        box(s, M, y, lw, ch, fill=CARD, line=LINE, radius=0.26, name="Cartão")
        if k < len(icons):
            icon_badge(s, icons[k], M + 0.35, y + (ch - 0.66) / 2, 0.66, fill=L.get("sand-mid", "F4EDE4"), color=INK2)
        text(s, M + 1.3, y, lw - 1.55, ch, [[(lab + ":", {"bold": True, "size": 22})] if lab else [],
                                           [(rest, {"size": 18, "color": INK2})]], anchor="m", after=4,
             spacing=1.05)
    rx = M + lw + 0.4
    rw = W - M - rx
    box(s, rx, y0, rw, 4.5, fill=PRI, radius=0.32, shade=dict(blur=30, dist=10, alpha=18), name="Destaque")
    if len(icons) >= 3:
        icon(s, icons[2], "FFFFFF", rx + 0.5, y0 + 0.5, 0.7)
    lab, rest = right
    text(s, rx + 0.5, y0 + 1.5, rw - 1.0, 0.9, lab or "", size=48, bold=True, color="FFFFFF", spc=-1.5)
    text(s, rx + 0.5, y0 + 2.5, rw - 1.0, 1.7, rest, size=24, color="FFE5D2", spacing=1.1)
    page_no(s, d["num"])
    return s


def l_grade(prs, d):
    s = solid_slide(prs, BG)
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"])
    subtitle(s, d, dark=False)
    items = d["topics"]
    n = len(items)
    cols = 3 if n in (3, 6) else min(n, 4)
    rows = (n + cols - 1) // cols
    gap = 0.35
    cw = (CW - gap * (cols - 1)) / cols
    top = 2.2
    ch = (6.75 - top - gap * (rows - 1)) / rows
    tints = [(L.get("brand-mid", "FFE5D2"), PRI), ("E2EDDC", OK), ("DDE9F6", TUTOR)]
    icons = ICONS.get(d["num"], [])
    for k, t in enumerate(items):
        x = M + (k % cols) * (cw + gap)
        y = top + (k // cols) * (ch + gap)
        soft, strong = tints[k % 3]
        box(s, x, y, cw, ch, fill=soft, radius=0.34, name="Cartão")
        if k < len(icons):
            d0 = 1.2
            box(s, x + 0.45, y + 0.5, d0, d0, fill=strong, kind=MSO_SHAPE.OVAL)
            icon(s, icons[k], "FFFFFF", x + 0.45 + d0 * 0.24, y + 0.5 + d0 * 0.24, d0 * 0.52)
        text(s, x + 0.45, y + ch - 1.55, cw - 0.9, 1.2, t, size=fit_size([t], 2 * (cw - 0.9), 26, 20, True),
             bold=True, color=INK, anchor="b", spacing=1.0, spc=-0.4)
    page_no(s, d["num"])
    return s


def l_passos(prs, d):
    s = dark_slide(prs, "section")
    eyebrow(s, d.get("Etiqueta"), M, EY_Y, color=DPRI)
    title(s, d["Título"], color=DINK, size=44)
    subtitle(s, d, dark=True)
    steps = []
    for t in d["topics"][:4]:
        m = re.match(r"^(\d+)[.)]\s*(.*)$", t)
        steps.append((m.group(1), m.group(2)) if m else (str(len(steps) + 1), t))
    n = len(steps)
    colw = CW / n
    cy = 3.55
    dd = 1.05
    line(s, M + colw / 2, cy, M + colw * (n - 0.5), cy, "6B4A33", 3)
    for k, (num, t) in enumerate(steps):
        cx = M + colw * k + colw / 2
        c = box(s, cx - dd / 2, cy - dd / 2, dd, dd, fill=DPRI if k == n - 1 else DBG, line=DPRI, lw=3,
                kind=MSO_SHAPE.OVAL, name=f"Passo {num}")
        text(s, 0, 0, 0, 0, num, size=32, bold=True, color=DBG if k == n - 1 else DINK, align="c", anchor="m",
             shape=c)
        text(s, cx - colw / 2 + 0.2, cy + 0.85, colw - 0.4, 1.4, t, size=22, color=DINK, align="c",
             spacing=1.05, name=f"Texto {num}")
    page_no(s, d["num"], dark=True)
    return s


def l_duas_colunas(prs, d):
    s = solid_slide(prs, "FFFFFF")
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"])
    subtitle(s, d, dark=False)
    items = [split_label(t) for t in d["topics"]]
    half = (len(items) + 1) // 2
    gap = 0.6
    colw = (CW - gap) / 2
    top, rh = 2.15, 1.5
    icons = ICONS.get(d["num"], [])
    for k, (lab, rest) in enumerate(items):
        col, row = divmod(k, half)
        x = M + col * (colw + gap)
        y = top + row * rh
        box(s, x, y, colw, 0.012, fill=LINE)
        if k < len(icons):
            icon(s, icons[k], PRI, x, y + 0.42, 0.5)
        text(s, x + 0.8, y + 0.28, colw - 0.8, 1.0, [[(lab or "", {"bold": True, "size": 24, "spc": -0.4})],
                                                    [(rest, {"size": 18, "color": INK2})]], after=3,
             spacing=1.05)
    page_no(s, d["num"])
    return s


def l_icones(prs, d):
    s = solid_slide(prs, PRI_SOFT)
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"])
    subtitle(s, d, dark=False)
    items = [split_label(t) for t in d["topics"][:4]]
    n = len(items)
    colw = CW / n
    icons = ICONS.get(d["num"], [])
    cols = [PRI, OK, TUTOR]
    for k, (lab, rest) in enumerate(items):
        cx = M + colw * k + colw / 2
        dd = 1.5
        box(s, cx - dd / 2, 2.35, dd, dd, fill=cols[k % 3], kind=MSO_SHAPE.OVAL,
            shade=dict(blur=20, dist=6, alpha=18))
        if k < len(icons):
            icon(s, icons[k], "FFFFFF", cx - dd * 0.27, 2.35 + dd * 0.23, dd * 0.54)
        text(s, cx - colw / 2 + 0.25, 4.15, colw - 0.5, 0.55, lab or "", size=28, bold=True, align="c", spc=-0.5)
        text(s, cx - colw / 2 + 0.25, 4.8, colw - 0.5, 1.4, rest, size=19, color=INK2, align="c", spacing=1.1)
    page_no(s, d["num"])
    return s


def _diagram_crop(img):
    from PIL import ImageOps
    with Image.open(img) as im:
        bb = ImageOps.invert(im.convert("L")).getbbox() or (0, 0, im.width, im.height)
        iwp, ihp = im.size
    l, t, r, b = max(0, bb[0] - 20), max(0, bb[1] - 20), min(iwp, bb[2] + 20), min(ihp, bb[3] + 20)
    return (l / iwp, t / ihp, 1 - r / iwp, 1 - b / ihp), (r - l) / (b - t), (l, t, r, b, iwp, ihp)


def l_diagrama(prs, d, with_detail=False):
    s = solid_slide(prs, BG)
    title(s, d["Título"], y=0.5, size=30, h=0.6)
    img = d["img"]
    crop, ratio, (l, t, r, b, iwp, ihp) = _diagram_crop(img)
    cx, cy = M - 0.3, 1.3
    cw, ch = (W - 2 * (M - 0.3)) if not with_detail else 8.9, 5.85
    card(s, cx, cy, cw, ch, radius=0.18)
    pad = 0.2
    iw, ih = cw - 2 * pad, (cw - 2 * pad) / ratio
    if ih > ch - 2 * pad:
        ih = ch - 2 * pad
        iw = ih * ratio
    ix, iy = cx + (cw - iw) / 2, cy + (ch - ih) / 2
    picture(s, img, ix, iy, iw, ih, crop=crop, name="Diagrama")
    if with_detail:
        key = pathlib.Path(img).stem
        fx, fy, fw, fh = DETAIL.get(key, (0.4, 0.4, 0.2, 0.2))
        # DETAIL é relativo à imagem inteira; converte para a área recortada
        cl, ctop = l / iwp, t / ihp
        sw, shh = (r - l) / iwp, (b - t) / ihp
        rel = ((fx - cl) / sw, (fy - ctop) / shh, fw / sw, fh / shh)
        dx = cx + cw + 0.35
        dw = W - 0.45 - dx - 0.2
        dh = dw / (fw * iwp / (fh * ihp)) + 0.2
        detail_zoom(s, img, (ix, iy, iw, ih), rel, key, dx, cy + (ch - dh) / 2, dw)
    page_no(s, d["num"])
    return s


def l_tela_cheia(prs, d):
    """Palco escuro: faixa superior com etiqueta e título; o print inteiro abaixo, encostado na borda de baixo."""
    s = solid_slide(prs, DBG)
    p = d["img"]
    lab = d.get("Etiqueta", "")
    band = 0.95
    cw = chip(s, lab, M, (band - 0.4) / 2 + 0.05)
    text(s, M + cw + 0.25, 0.05, 9, band, d["Título"], size=28, bold=True, color=DINK, anchor="m", spc=-0.6,
         name="Título")
    ih = H - band
    iw = ih * img_ratio(p)
    if iw > W - 0.4:
        iw = W - 0.4
        ih = iw / img_ratio(p)
    ix = (W - iw) / 2
    box(s, ix - 0.05, H - ih - 0.05, iw + 0.1, ih + 0.5, fill=DLINE, radius=0.12,
        shade=dict(blur=40, dist=0, alpha=60), name="Borda da tela")
    picture(s, p, ix, H - ih, iw, ih, name="Tela do protótipo")
    return s


def l_tela_inclinada(prs, d, variant=0):
    lab = d.get("Etiqueta", "")
    c1, c2 = (L.get("peach-mid", "FFCAA5"), L.get("butter", "FFF1C2")) if variant % 2 == 0 else \
        (L.get("sage-mid", "C8DCBE"), L.get("blue-mid", "BED5EE"))
    s = image_slide(prs, gradient_png(f"tilt{variant % 2}", c1, c2))
    side = "left" if variant % 2 == 0 else "right"
    png = perspective_png(d["img"], side=side)
    with Image.open(png) as im:
        r = im.width / im.height
    pw = 9.6
    ph = pw / r
    tx = M if side == "left" else W - M - 3.6
    px = W - pw + 0.5 if side == "left" else -0.5
    picture(s, png, px, (H - ph) / 2 + 0.25, pw, ph, name="Tela em perspectiva")
    chip(s, lab, tx, 2.6)
    text(s, tx, 3.2, 3.6, 2.0, d["Título"], size=fit_size(d["Título"].split(), 3.5, 44, 30, True), bold=True,
         color=INK, spc=-1, spacing=0.95, name="Título")
    page_no(s, d["num"], x=None if side == "left" else M)
    return s


def l_tela_destaque(prs, d, variant=0):
    s = solid_slide(prs, BG if variant % 2 == 0 else "FFFFFF")
    lab = d.get("Etiqueta", "")
    w0 = chip(s, lab, M, 0.55)
    text(s, M + w0 + 0.25, 0.43, 8, 0.64, d["Título"], size=30, bold=True, anchor="m", spc=-0.6, name="Título")
    bw = 7.4
    rect = frame_shapes(s, d["img"], M, 1.55, bw)
    key = pathlib.Path(d["img"]).stem
    cb = DETAIL.get(key, (0.35, 0.35, 0.3, 0.3))
    with Image.open(d["img"]) as im:
        ratio = (cb[2] * im.width) / (cb[3] * im.height)
    dx = M + bw + 0.5
    dw = W - 0.45 - dx - 0.2
    max_h = rect[3] + 0.1
    if dw / ratio > max_h:
        dw = max_h * ratio
    dh = dw / ratio + 0.2
    dx = dx + (W - 0.45 - 0.2 - dx - dw) / 2
    detail_zoom(s, d["img"], rect, cb, key, dx, 1.55 + 0.34 + (rect[3] - dh) / 2, dw)
    page_no(s, d["num"])
    return s


def l_tela_moldura(prs, d, variant=0):
    s = solid_slide(prs, BG if variant % 2 == 0 else "FFFFFF")
    bw = 9.95
    bar, pad = 0.34, 0.06
    fh = bar + (bw - 2 * pad) / img_ratio(d["img"]) + pad
    by = (H - fh) / 2
    right = variant % 2 == 0
    bx = W - 0.45 - bw if right else 0.45
    sx = 0.6 if right else bx + bw + 0.3
    lw = (bx - sx - 0.25) if right else (W - 0.5 - sx)
    lab = d.get("Etiqueta", "")
    chip(s, lab, sx, by + 0.05)
    size = fit_size(d["Título"].split(), lw, 30, 22, True)
    text(s, sx, by + 0.7, lw, 2.4, d["Título"], size=size, bold=True, spc=-0.6, spacing=0.95, name="Título")
    frame_shapes(s, d["img"], bx, by, bw)
    text(s, sx, 7.0, 1.0, 0.25, str(d["num"]), size=10, font=MONO, color="B6A796", name="Número")
    return s


def l_duas_telas(prs, d):
    """Tela clara grande + a mesma tela no modo escuro, menor, sobreposta no canto inferior esquerdo."""
    s = solid_slide(prs, BG)
    lab = d.get("Etiqueta", "")
    cw = chip(s, lab, M, 0.55)
    text(s, M + cw + 0.25, 0.43, 7, 0.64, d["Título"], size=30, bold=True, anchor="m", spc=-0.6, name="Título")
    imgs = d["imgs"] + [d["img"]] * (2 - len(d["imgs"]))
    bw = 9.2
    frame_shapes(s, imgs[0], W - 0.4 - bw, 1.25, bw)
    b = framed_png(imgs[1], dark=True)
    pb = CACHE / f"frame-b-{imgs[1].stem}-{int(imgs[1].stat().st_mtime)}.png"
    b.save(pb)
    w2 = 4.3
    h2 = w2 * b.height / b.width
    x2, y2 = 0.45, H - 0.35 - h2
    box(s, x2, y2, w2, h2, fill=DBG, radius=0.14, shade=dict(blur=40, dist=12, alpha=45), name="Sombra")
    picture(s, pb, x2, y2, w2, h2, name="Tela modo escuro")
    return s


def l_tela_lado(prs, d):
    s = solid_slide(prs, BG)
    lab = d.get("Etiqueta", "")
    col = PROFILE.get(lab, PRI)
    pw = 4.3
    box(s, 0, 0, pw, H, fill=col, name="Painel de cor")
    chip(s, lab, M, 2.7, fill="FFFFFF", color=col)
    text(s, M, 3.3, pw - M - 0.3, 2.2, d["Título"], size=fit_size(d["Título"].split(), pw - M - 0.4, 46, 30, True),
         bold=True, color="FFFFFF", spc=-1, spacing=0.95, name="Título")
    frame_shapes(s, d["img"], pw + 0.55, 0.9, W - pw - 0.55 + 1.2, h_max=H - 0.9)
    page_no(s, d["num"], dark=True, x=M)
    return s


def l_encerramento(prs, d):
    s = dark_slide(prs, "section")
    lw = 6.6
    title(s, d["Título"], M, 0.9, lw, 1.6, size=44, color=DINK, spacing=0.95)
    topics = d["topics"][:3]
    size = fit_size(topics, lw - 1.05, 24, 18)
    for k, t in enumerate(topics):
        y = 3.05 + k * 1.05
        ic = ICONS.get(d["num"], [None] * 3)[k]
        if ic:
            icon_badge(s, ic, M, y, 0.7, fill=DLINE, color=DPRI)
        text(s, M + 1.05, y, lw - 1.05, 0.7, t, size=size, color=DINK, anchor="m", name=f"Tópico {k + 1}")
    if d["img"]:
        frame_shapes(s, d["img"], 7.75, 2.2, W - M - 7.75, dark=True)
    page_no(s, d["num"], dark=True)
    return s


def l_conteudo(prs, d):  # reserva: título + até 3 tópicos
    s = solid_slide(prs, BG)
    eyebrow(s, d.get("Etiqueta"), M, EY_Y)
    title(s, d["Título"], size=44)
    for k, t in enumerate(d["topics"][:3]):
        text(s, M, 2.8 + k * 1.0, CW, 0.7, t, size=fit_size(d["topics"][:3], CW, 28, 20), anchor="m")
    page_no(s, d["num"])
    return s


def _idea(t):
    """'Nome (Autor): frase' -> (nome, autor, frase)."""
    m = re.match(r"^(.*?)\s*\(([^)]*)\):\s*(.*)$", t)
    if m:
        return m.group(1), m.group(2), m.group(3)
    lab, rest = split_label(t)
    return lab or "", "", rest


def l_ideias(prs, d, variant=0):
    items = [_idea(t) for t in d["topics"][:3]]
    icons = ICONS.get(d["num"], [None] * 3)
    tints = [(L.get("brand-mid", "FFE5D2"), PRI), ("E2EDDC", OK), ("DDE9F6", TUTOR)]
    if variant % 2 == 0:
        # três cartões em pastel
        s = solid_slide(prs, BG)
        eyebrow(s, d.get("Etiqueta"), M, EY_Y)
        title(s, d["Título"])
        gap = 0.35
        cw = (CW - 2 * gap) / 3
        y, ch = 2.1, 4.75
        for k, (name, author, use) in enumerate(items):
            x = M + k * (cw + gap)
            soft, strong = tints[k % 3]
            box(s, x, y, cw, ch, fill=soft, radius=0.34, name="Cartão")
            box(s, x + 0.4, y + 0.4, 0.95, 0.95, fill="FFFFFF", kind=MSO_SHAPE.OVAL)
            if icons[k]:
                icon(s, icons[k], strong, x + 0.4 + 0.2, y + 0.4 + 0.2, 0.55)
            text(s, x + 0.4, y + 1.6, cw - 0.8, 1.0, name, size=fit_size([name], 2 * (cw - 0.8), 24, 20, True),
                 bold=True, color=INK, spacing=1.0, name="Ideia")
            text(s, x + 0.4, y + 2.55, cw - 0.8, 0.5, author, size=14, color=INK2, name="Autor")
            box(s, x + 0.4, y + 3.05, cw - 0.8, 0.015, fill="FFFFFF")
            text(s, x + 0.4, y + 3.2, cw - 0.8, 1.4, [[("NO AGENTLAB", {"font": HEAD, "size": 11, "color": strong,
                                                                          "spc": 1.2})], use],
                 size=17, color=INK, after=5, spacing=1.05, name="No AgentLab")
    else:
        # três linhas com ícone, fundo branco e coluna "No AgentLab" à direita
        s = solid_slide(prs, "FFFFFF")
        eyebrow(s, d.get("Etiqueta"), M, EY_Y)
        title(s, d["Título"])
        top, rh = 2.15, 1.5
        ax, aw = M + 1.35, 4.7
        bx = ax + aw + 0.4
        bw = W - M - bx
        for k, (name, author, use) in enumerate(items):
            y = top + k * rh
            soft, strong = tints[k % 3]
            if k:
                box(s, M, y - 0.12, CW, 0.015, fill=LINE)
            box(s, M, y + 0.1, 1.0, 1.0, fill=soft, radius=0.3)
            if icons[k]:
                icon(s, icons[k], strong, M + 0.22, y + 0.32, 0.56)
            text(s, ax, y + 0.05, aw, 1.2, [[(name, {"bold": True, "size": 24})],
                                           [(author, {"size": 14, "color": INK2})]], after=3, spacing=1.0,
                 anchor="m", name="Ideia")
            pill = box(s, bx, y + 0.12, 1.85, 0.38, fill=soft, radius=0.19)
            text(s, 0, 0, 0, 0, "NO AGENTLAB", size=11, font=HEAD, color=strong, align="c", anchor="m", shape=pill,
                 spc=1.2)
            text(s, bx, y + 0.6, bw, 0.75, use, size=22, color=INK, spacing=1.05, name="No AgentLab")
    page_no(s, d["num"])
    return s


LAYOUTS = {
    "capa": l_capa, "citacao": l_citacao, "numero-grande": l_numero, "comparacao": l_comparacao,
    "grade": l_grade, "3-passos": l_passos, "duas-colunas": l_duas_colunas, "icones": l_icones, "ideias-com-uso": l_ideias,
    "diagrama-cheio": l_diagrama, "diagrama": l_diagrama,
    "diagrama-com-destaque": lambda p, d: l_diagrama(p, d, with_detail=True),
    "tela-cheia": l_tela_cheia, "tela-inclinada": l_tela_inclinada, "tela-com-destaque": l_tela_destaque,
    "tela-moldura": l_tela_moldura, "tela": l_tela_moldura, "duas-telas": l_duas_telas, "tela-lado": l_tela_lado,
    "tela-sangrando": l_tela_lado, "encerramento": l_encerramento, "conteudo": l_conteudo,
}
VARIANTS = {"tela-inclinada", "tela-com-destaque", "tela-moldura", "ideias-com-uso"}


def build():
    import inspect
    prs = Presentation()
    prs.slide_width, prs.slide_height = I(W), I(H)
    apply_theme(prs)
    prs.core_properties.title = "AgentLab"
    prs.core_properties.author = "Davi Guilherme, Rafael Santos e Pedro Yutaro"
    prs.core_properties.subject = "Informática Aplicada à Educação I"
    seen = {}
    groups = []
    for i, d in enumerate(parse_slides()):
        fn = LAYOUTS.get(d["layout"], l_conteudo)
        if d["layout"] in VARIANTS:
            v = seen.get(d["layout"], 0)
            seen[d["layout"]] = v + 1
            s = fn(prs, d, variant=v)
        else:
            s = fn(prs, d)
        source_line(s, d)
        put_notes(s, d)
        tipo = norm(d.get("Tipo"))
        sec = {"capa": "Abertura", "conteudo": "Problema e proposta", "diagrama": "Modelagem",
               "tela": "Protótipo", "encerramento": "Encerramento"}.get(tipo, "Outros")
        if not groups or groups[-1][0] != sec:
            groups.append((sec, []))
        groups[-1][1].append(i)
    add_sections(prs, groups)
    prs.save(OUT)
    print(f"ok: {OUT}  ({len(prs.slides)} slides; paleta: {PAL_SRC})")


if __name__ == "__main__":
    build()
