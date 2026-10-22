"""Gera entrega/AgentLab-Apresentacao-AP1.pptx a partir do roteiro (texto/slides.md) e das imagens.

Uso:  python3 entrega/slides_build/build_deck.py

- As imagens são lidas por caminho a cada execução (img/telas, img/modelagem). Se as telas mudarem,
  é só rodar de novo. Se existirem as variantes *-dark.png, elas são usadas nos slides escuros.
- A paleta vem de prototipo/src/index.css (ver brand.py). Fontes: Arial (títulos e texto) e Consolas
  (rótulos), que existem no Windows e no Mac, para o deck abrir igual no PowerPoint do estudante.
- Sistema de layout: Keynote "Basic White/Black" (via @slidev/theme-apple-basic, MIT). Ver
  texto/REFERENCIA_SLIDES.md. Grade: canvas 16:9 de 13,333 x 7,5 pol., margem lateral 0,76 pol.
  (px-14), topo 0,54 pol. (py-10), escala de tipo 36/60/96 pt, um assunto por slide.
- Os marcadores numerados nas telas usam coordenadas relativas (0 a 1) definidas em CALLOUTS;
  ajuste ali se o layout das telas mudar.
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

TOTAL = 13          # slides numerados do roteiro (os divisores não contam)

CALLOUTS = {
    # tela: [(x, y, largura, altura) da área destacada, relativos à imagem (0 a 1)]
    # 04: (1) abas bloqueadas do stepper, (2) progresso "4/4 seções"
    "04-especificacao": [(0.388, 0.184, 0.588, 0.07), (0.828, 0.29, 0.14, 0.042)],
    # 05: (1) barra de níveis N1/N2/N3, (2) recusa "Sem respostas prontas", (3) cota na barra lateral
    "05-ambiente-tutor": [(0.726, 0.236, 0.246, 0.05), (0.754, 0.62, 0.218, 0.198), (0.008, 0.756, 0.155, 0.17)],
    # 10: (1) cartão "Precisam de atenção", (2) conceito com mais erro
    "10-painel": [(0.587, 0.23, 0.192, 0.2), (0.198, 0.69, 0.35, 0.052)],
}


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
def header(slide, eyebrow, title, sub=None, dark=False):
    text(slide, M, EY_Y, CW, 0.26, eyebrow.upper(), size=10.5, font=MONO, color=DPRI if dark else PRI,
         spc=1.5, bold=True, name="Sobrelinha")
    text(slide, M, TI_Y, CW, 0.66, title, size=34, bold=True, color=DINK if dark else INK, spc=-0.6,
         name="Título")
    if sub:
        text(slide, M, SUB_Y, CW, 0.34, sub, size=15, color=DINK2 if dark else INK2, name="Apoio")


def footer(slide, n, dark=False):
    c = DINK2 if dark else INK2
    text(slide, M, 7.05, 6, 0.22, "AgentLab  ·  Informática Aplicada à Educação I  ·  AP1", size=9, color=c,
         name="Rodapé")
    text(slide, W - M - 1.5, 7.05, 1.5, 0.22, [[(f"{n:02d}", {"bold": True, "color": DINK if dark else INK}),
                                               f" / {TOTAL}"]], size=9, font=MONO, color=c, align="r",
         name="Número")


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


def marker(slide, n, cx, cy, d=0.38):
    s = box(slide, cx - d / 2, cy - d / 2, d, d, fill=MARK, line="FFFFFF", lw=2, kind=MSO_SHAPE.OVAL,
            shade=dict(blur=8, dist=2, alpha=35), name=f"Marcador {n}")
    text(slide, 0, 0, 0, 0, str(n), size=13, bold=True, color="FFFFFF", align="c", anchor="m", shape=s)
    return s


def markers(slide, key, rect, which=None):
    ix, iy, iw, ih = rect
    for k, (fx, fy, fw, fh) in enumerate(CALLOUTS[key], 1):
        if which and k not in which:
            continue
        x, y, w, h = ix + fx * iw, iy + fy * ih, fw * iw, fh * ih
        box(slide, x, y, w, h, line=MARK, lw=2.25, radius=0.06, name=f"Destaque {k}")
        if fx + fw > 0.85:   # perto da borda direita: marcador do lado de fora, à esquerda
            marker(slide, k, x - 0.2, y + min(h / 2, 0.22))
        else:
            marker(slide, k, x + w, y)


def legend_item(slide, n, x, y, w, title, desc=None, dark=False, d=0.32):
    s = box(slide, x, y + 0.02, d, d, fill=MARK, kind=MSO_SHAPE.OVAL)
    text(slide, 0, 0, 0, 0, str(n), size=11, bold=True, color="FFFFFF", align="c", anchor="m", shape=s)
    paras = [[(title, {"bold": True, "color": DINK if dark else INK})]]
    if desc:
        paras.append([(desc, {"size": 12.5, "color": DINK2 if dark else INK2})])
    text(slide, x + d + 0.16, y, w - d - 0.16, 0.8, paras, size=14, after=2)


def avatar(slide, initials, x, y, d, fill, color="FFFFFF", size=None):
    s = box(slide, x, y, d, d, fill=fill, kind=MSO_SHAPE.OVAL)
    text(slide, 0, 0, 0, 0, initials, size=size or d * 26, bold=True, color=color, align="c", anchor="m",
         shape=s)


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


# ================================================================= slides
SECTIONS = [("01", "O problema", "Por que a formação em TI precisa mudar"),
            ("02", "A proposta", "Para quem, o quê e com que base"),
            ("03", "Modelagem e protótipo", "Do requisito à tela")]
PEOPLE = {"Davi": ("Davi Guilherme", "DG"), "Rafael": ("Rafael Santos", "RS"), "Pedro": ("Pedro Yutaro", "PY")}


def s_cover(prs):
    s = dark_slide(prs, "cover")
    picture(s, HERE / "assets" / "logo-mark.png", M, 1.55, 0.62, 0.62, name="Marca AgentLab")
    text(s, M, 2.35, 6.0, 0.3, "INFORMÁTICA APLICADA À EDUCAÇÃO I  ·  AP1", size=11, font=MONO, color=DPRI,
         bold=True, spc=1.5)
    text(s, M, 2.72, 6.2, 1.1, "AgentLab", size=66, bold=True, color=DINK, spc=-2)
    text(s, M, 3.92, 5.5, 1.0, "Aprender a integrar IA ao software com critério", size=24, color=DINK2,
         spacing=1.05)
    text(s, M, 6.02, 5.6, 0.62, [[("Davi Guilherme  ·  Rafael Santos  ·  Pedro Yutaro", {"bold": True,
                                                                                         "color": DINK})],
                               "Equipe AgentLab"], size=13, color=DINK2, after=3)
    browser(s, shot("05-ambiente-tutor", dark=True), 6.55, 1.45, 6.02, dark=True, url="agentlab.app/desafio")
    notes(s, "Davi Guilherme",
          "Bom dia. Somos Davi, Rafael e Pedro e vamos apresentar o AgentLab, uma plataforma web que ensina "
          "estudantes da fase final de cursos de TI a integrar IA ao desenvolvimento de software com critério e "
          "de forma ética. Vamos passar pelo problema, pela proposta, pelos requisitos e pela modelagem, e "
          "terminar com a demonstração do protótipo.")


def s_divider(prs, idx, speakers, rng):
    num, title, sub = SECTIONS[idx]
    s = dark_slide(prs, "section")
    text(s, M, 2.0, 6, 0.3, f"SEÇÃO {num} / 03", size=11, font=MONO, color=DPRI, bold=True, spc=1.5)
    text(s, M, 2.38, CW, 1.1, title, size=60, color=DINK, spc=-1.5)
    text(s, M, 3.5, CW, 0.45, sub, size=20, color=DINK2)
    # quem fala
    text(s, M, 4.62, 4, 0.26, "APRESENTA" if len(speakers) == 1 else "APRESENTAM", size=10, font=MONO,
         color=DINK2, bold=True, spc=1.5)
    x = M
    for sp in speakers:
        full, ini = PEOPLE[sp]
        avatar(s, ini, x, 5.0, 0.62, PRI, size=15)
        text(s, x + 0.78, 5.0, 2.4, 0.62, full, size=17, bold=True, color=DINK, anchor="m")
        x += 3.25
    text(s, M, 6.02, 6, 0.26, rng, size=10.5, font=MONO, color=DINK2)
    # navegação entre seções (barra de progresso no estilo Metropolis/Keynote)
    nx, nw = 6.45, 1.92
    for k, (n2, t2, _) in enumerate(SECTIONS):
        active = k == idx
        box(s, nx + k * (nw + 0.12), 6.55, nw, 0.05, fill=DPRI if active else "343845")
        text(s, nx + k * (nw + 0.12), 6.68, nw, 0.4, [[(n2 + "  ", {"font": MONO, "bold": True}), t2]],
             size=10, color=DINK if active else DINK2)
    names = " e ".join(PEOPLE[sp][0] for sp in speakers) if len(speakers) <= 2 else \
        ", ".join(PEOPLE[sp][0] for sp in speakers[:-1]) + " e " + PEOPLE[speakers[-1]][0]
    notes(s, names, f"Transição para a seção {num}, {title.lower()} ({rng}). Slide de passagem, sem fala "
                    f"longa: quem abre a seção anuncia o tema em uma frase e segue.")
    return s


def s_problem(prs):
    s = light_slide(prs)
    header(s, "01 · O problema", "O curso ensina código; o trabalho já usa IA")
    items = [("code-xml", "Currículo preso à sintaxe", "Sintaxe e modelagem seguem no centro; o trabalho já inclui LLMs e agentes."),
             ("bot", "IA usada sem critério", "O egresso usa IA, mas não sabe avaliar o que recebe."),
             ("shuffle", "Aprendizado solto", "Hoje cada um aprende sozinho, sem trilha nem retorno."),
             ("book-x", "Professor sem apoio", "Falta material pronto e formação em IA aplicada.")]
    gap = 0.3
    cw = (CW - 3 * gap) / 4
    y, h = CT + 0.15, 3.55
    for k, (ic, t, d) in enumerate(items):
        x = M + k * (cw + gap)
        card(s, x, y, cw, h)
        icon_badge(s, ic, x + 0.32, y + 0.36, 0.72)
        text(s, x + cw - 0.9, y + 0.42, 0.6, 0.3, f"0{k + 1}", size=11, font=MONO, color=INK2, align="r",
             bold=True)
        text(s, x + 0.32, y + 1.5, cw - 0.64, 0.8, t, size=19, bold=True, spc=-0.3, spacing=0.95)
        text(s, x + 0.32, y + 2.35, cw - 0.64, 1.4, d, size=15, color=INK2, spacing=1.1)
    footer(s, 2)
    notes(s, "Pedro Yutaro",
          "Os cursos de TI ainda formam sobretudo em sintaxe e modelagem. Isso continua necessário, mas o trabalho "
          "mudou: assistentes de código, modelos por API e agentes já fazem parte da rotina. O estudante chega ao "
          "estágio sabendo programar e sem critério para decidir quando a IA ajuda e quando atrapalha. O "
          "aprendizado é feito por conta própria, e o professor muitas vezes não tem material pronto nem formação "
          "em IA aplicada. Essa percepção vem da nossa experiência como estudantes e está registrada na Etapa I.")


def s_evidence(prs):
    s = light_slide(prs)
    header(s, "01 · Evidências", "O trabalho mudou; a orientação não acompanhou")
    colw = (CW - 0.9) / 2
    stats = [("trending-up", "170 mi", "postos criados até 2030", "e 92 milhões extintos; quase 40% das competências mudam",
              "WEF  ·  Future of Jobs 2025"),
             ("school", "7 em 10", "alunos do ensino médio usam IA", "generativa em tarefas escolares; só cerca de 1 em 3 recebeu orientação",
              "Cetic.br  ·  TIC Educação 2024")]
    for k, (ic, big, lead, det, src) in enumerate(stats):
        x = M + k * (colw + 0.9)
        icon_badge(s, ic, x, CT + 0.05, 0.62)
        text(s, x, CT + 0.82, colw, 1.35, big, size=88, bold=True, color=PRI, spc=-3)
        text(s, x, CT + 2.28, colw - 0.3, 0.4, lead, size=20, bold=True)
        text(s, x, CT + 2.72, colw - 0.6, 0.7, det, size=15, color=INK2, spacing=1.1)
        text(s, x, CT + 3.5, colw, 0.25, src.upper(), size=9.5, font=MONO, color=INK2, bold=True, spc=1)
    box(s, M + colw + 0.45, CT + 0.1, 0.012, 3.6, fill=LINE)
    nb = box(s, M, 6.18, CW, 0.62, fill=WARN_SOFT, radius=0.12)
    icon(s, "info", WARN_INK, M + 0.22, 6.18 + 0.16, 0.3)
    text(s, M + 0.68, 6.18, CW - 0.9, 0.62, [[("Limite: ", {"bold": True}),
                                            "os dados sobre ensino técnico e superior de TI são indiretos. Tratamos como indício, não como prova."]],
         size=14, color=INK, anchor="m")
    footer(s, 3)
    notes(s, "Pedro Yutaro",
          "O relatório do Fórum Econômico Mundial projeta 170 milhões de postos criados e 92 milhões extintos até "
          "2030, e mudança de quase 40% das competências. A pesquisa TIC Educação 2024, do Cetic.br, mostra que "
          "sete em cada dez alunos do ensino médio já usam IA generativa e que só cerca de um terço recebeu "
          "orientação. Sendo honestos, esses dados tratam da educação básica e do mercado em geral. Para o ensino "
          "técnico e superior de TI, são indícios. Por isso retiramos da Etapa I um percentual de escolas que não "
          "conseguimos confirmar.")


def s_solutions(prs):
    s = light_slide(prs)
    header(s, "01 · Soluções existentes", "O que já existe e o que falta")
    cols = ["Conteúdo técnico de IA", "Tutor que não dá a resposta", "Especificação antes do código",
            "Uso crítico avaliado", "Professor acompanha a turma"]
    rows = [("CS50.ai", "Harvard  ·  curso introdutório", ["part", "yes", "no", "no", "no"], False),
            ("Hugging Face, DeepLearning.AI, Microsoft", "estudo individual", ["yes", "no", "no", "no", "no"], False),
            ("AgentLab", "nossa proposta", ["yes", "yes", "yes", "yes", "yes"], True)]
    namew = 3.85
    cw = (CW - namew) / len(cols)
    top = CT - 0.05
    hh = 0.72
    for j, c in enumerate(cols):
        text(s, M + namew + j * cw + 0.08, top, cw - 0.16, hh, c, size=13, bold=True, color=INK2, align="c",
             anchor="b", spacing=0.95)
    rh = 0.94
    y0 = top + hh + 0.22
    for i, (nm, sub, vals, hi) in enumerate(rows):
        y = y0 + i * (rh + 0.14)
        if hi:
            box(s, M, y, CW, rh, fill=PRI, radius=0.14, shade=dict(blur=16, dist=5, alpha=22))
        else:
            card(s, M, y, CW, rh, shade=False)
        text(s, M + 0.32, y, namew - 0.4, rh,
             [[(nm, {"bold": True, "size": 16, "color": "FFFFFF" if hi else INK})],
              [(sub, {"size": 12, "color": "D9E1FF" if hi else INK2})]], anchor="m", after=2, spacing=0.95)
        for j, v in enumerate(vals):
            cx = M + namew + j * cw + cw / 2
            d = 0.46
            if v == "yes":
                f, ic, col = ("FFFFFF", "check", PRI) if hi else (OK_SOFT, "check", OK)
            elif v == "part":
                f, ic, col = (MARK_SOFT, "minus", WARN_INK)
            else:
                f, ic, col = ("EEF0F4", "x", "9A9EAA")
            box(s, cx - d / 2, y + (rh - d) / 2, d, d, fill=f, kind=MSO_SHAPE.OVAL)
            icon(s, ic, col, cx - 0.14, y + rh / 2 - 0.14, 0.28)
            if v == "part":
                text(s, cx - cw / 2, y + rh / 2 + 0.25, cw, 0.2, "introdutório", size=9.5, color=WARN_INK,
                     align="c")
    ly = y0 + 3 * (rh + 0.14) + 0.12
    icon(s, "arrow-right", PRI, M, ly + 0.03, 0.3)
    text(s, M + 0.45, ly, CW - 0.5, 0.4,
         [[("Falta: ", {"bold": True, "color": PRI_INK}),
           "especificação antes do código, uso crítico avaliado e acompanhamento do professor."]], size=16)
    footer(s, 4)
    notes(s, "Pedro Yutaro",
          "Procuramos o que já existe. O CS50.ai, de Harvard, tem um tutor que conduz o aluno sem entregar a "
          "resposta, mas é para um curso introdutório. Os cursos da Hugging Face, da DeepLearning.AI e da "
          "Microsoft são bons materiais técnicos, voltados ao estudo individual; até onde verificamos nas páginas "
          "deles, não trazem gestão de turma nem painel para o professor. O que não encontramos foi a combinação "
          "que propomos.")


def s_audience(prs):
    s = light_slide(prs)
    header(s, "02 · Público-alvo e usuários", "Para quem é o AgentLab",
           "Estudantes da fase final de cursos técnicos e superiores de TI, que já programam e consomem APIs")
    personas = [("LA", PRI, "Estudante  ·  público principal", "Lucas Andrade", "22 anos, 6º período de ADS, estagiário",
                 "Usa IA no improviso e quer saber explicar suas decisões ao time."),
                ("ML", TUTOR, "Professora  ·  mediadora", "Profa. Márcia Lopes", "Engenharia de Software e Projeto Integrador",
                 "Domina a disciplina, sem formação em IA. Quer desafios prontos e um painel simples."),
                ("BT", OK, "Monitora  ·  apoio", "Bianca Torres", "8º período, monitora da disciplina",
                 "Quer ver quem está travado antes que o colega peça ajuda.")]
    gap = 0.3
    cw = (CW - 2 * gap) / 3
    y, h = CT + 0.1, 3.55
    for k, (ini, col, role, name, prof, need) in enumerate(personas):
        x = M + k * (cw + gap)
        card(s, x, y, cw, h)
        avatar(s, ini, x + 0.35, y + 0.38, 0.8, col, size=19)
        text(s, x + 1.35, y + 0.38, cw - 1.6, 0.8, role.upper(), size=9.5, font=MONO, bold=True, color=col,
             anchor="m", spc=0.8, spacing=1.2)
        text(s, x + 0.35, y + 1.42, cw - 0.7, 0.4, name, size=20, bold=True, spc=-0.3)
        text(s, x + 0.35, y + 1.84, cw - 0.7, 0.32, prof, size=12.5, color=INK2)
        box(s, x + 0.35, y + 2.3, cw - 0.7, 0.012, fill=LINE)
        text(s, x + 0.35, y + 2.45, cw - 0.7, 1.0, need, size=14.5, color=INK, spacing=1.1)
    sy = y + h + 0.33
    text(s, M, sy, 2.0, 0.42, "STAKEHOLDERS", size=10, font=MONO, bold=True, color=INK2, anchor="m", spc=1.5)
    cx = M + 1.75
    for t in ["Instituição  ·  paga a cota", "Coordenação", "Mercado"]:
        cwid = 0.42 + len(t) * 0.085
        chip = box(s, cx, sy, cwid, 0.42, fill=CARD, line=LINE, radius=0.21)
        text(s, 0, 0, 0, 0, t, size=12.5, color=INK, align="c", anchor="m", shape=chip)
        cx += cwid + 0.14
    text(s, W - M - 4.4, sy, 4.4, 0.42, "Personas fictícias, a partir da experiência da equipe", size=11,
         color=INK2, align="r", anchor="m", italic=True)
    footer(s, 5)
    notes(s, "Rafael Santos",
          "O público são estudantes da metade final de cursos técnicos e de graduação em TI que já programam e "
          "consomem APIs. O professor é o mediador e o monitor apoia a turma. Trabalhamos com três personas "
          "fictícias, construídas a partir da nossa experiência e não de entrevistas: Lucas, estudante e "
          "estagiário; a professora Márcia; e a monitora Bianca. Também consideramos a instituição, que paga a "
          "cota de uso, a coordenação, os familiares e o mercado que recebe os egressos.")


def s_objective(prs):
    s = light_slide(prs)
    header(s, "02 · Objetivo e proposta", "Objetivo e proposta")
    lw = 5.05
    text(s, M, CT - 0.05, lw, 1.3, "Desenvolver competências para integrar IA ao software de forma crítica e ética",
         size=22, bold=True, color=PRI_INK, spacing=1.05, spc=-0.3)
    rows = [("route", "Cinco trilhas e um módulo de ética", "Desafios inspirados no trabalho real"),
            ("list-checks", "Um ciclo por desafio", "Especificação, execução, tutor, avaliação e diário de decisões"),
            ("layout-dashboard", "Painel e cota para o professor", "Progresso da turma e consumo de IA sob controle")]
    y = CT + 1.55
    for ic, t, d in rows:
        icon_badge(s, ic, M, y, 0.56)
        text(s, M + 0.78, y - 0.02, lw - 0.78, 0.9, [[(t, {"bold": True, "size": 16})],
                                                   [(d, {"size": 13.5, "color": INK2})]], after=2, spacing=1.05)
        y += 1.05
    browser(s, shot("02-inicio"), 6.25, CT - 0.15, W - M - 6.25, url="agentlab.app/inicio")
    footer(s, 6)
    notes(s, "Davi Guilherme",
          "O objetivo é apoiar o estudante a integrar IA ao desenvolvimento de software com critério e ética, e "
          "dar ao professor condições de trabalhar o tema dentro das disciplinas que já existem. São cinco "
          "trilhas, de fundamentos de modelos de linguagem até avaliação de respostas, mais um módulo de ética. "
          "Em cada desafio, o estudante escreve a especificação, executa o código com acesso controlado a "
          "modelos, pede dicas ao tutor, recebe avaliação e registra no diário o que aceitou, adaptou ou "
          "descartou. Na imagem está a tela inicial do estudante.")


def s_foundations(prs):
    s = light_slide(prs)
    header(s, "02 · Fundamentação educacional", "Fundamentação educacional")
    cards = [("hammer", "Construcionismo e ABP", "Papert", "Cada trilha vira um projeto"),
             ("anchor", "Aprendizagem significativa", "Ausubel", "Parte do que o aluno já sabe"),
             ("layers", "Andaimento e ZDP", "Vygotsky; Wood, Bruner e Ross", "Dicas graduais em três níveis"),
             ("message-square-quote", "Feedback formativo", "Hattie e Timperley", "Retorno por critério"),
             ("pyramid", "Bloom revisada", "Anderson e Krathwohl", "Aplicar, avaliar e criar"),
             ("globe", "Marco de IA da UNESCO", "UNESCO, 2024", "Referência para os conteúdos")]
    gw = 5.8
    gap = 0.18
    cw = (gw - gap) / 2
    top = CT - 0.25
    ch = (CB - top - 2 * gap) / 3
    for k, (ic, t, a, d) in enumerate(cards):
        x = M + (k % 2) * (cw + gap)
        y = top + (k // 2) * (ch + gap)
        hi = k == 2
        card(s, x, y, cw, ch, fill=PRI_SOFT if hi else CARD, line="C9D6FF" if hi else LINE, shade=not hi)
        icon_badge(s, ic, x + 0.2, y + 0.2, 0.46, fill=PRI if hi else PRI_SOFT, color="FFFFFF" if hi else PRI)
        text(s, x + 0.8, y + 0.2, cw - 0.95, 0.46, a.upper(), size=8.5, font=MONO, bold=True, color=INK2,
             anchor="m", spacing=1.1, spc=0.4)
        text(s, x + 0.2, y + 0.8, cw - 0.36, ch - 0.9, [[(t, {"bold": True, "size": 13.5})],
                                                     [(d, {"size": 12, "color": PRI_INK if hi else INK2})]],
             after=2, spacing=1.0)
    bx = M + gw + 0.35
    bw = W - M - bx
    rect = browser(s, shot("05-ambiente-tutor"), bx, CT - 0.25, bw, url="agentlab.app/desafio")
    markers(s, "05-ambiente-tutor", rect, which=[1, 2])
    ly = rect[1] + rect[3] + 0.32
    half = (bw - 0.2) / 2
    legend_item(s, 1, bx, ly, half, "Dicas em 3 níveis", "pergunta, pista, indicação")
    legend_item(s, 2, bx + half + 0.2, ly, half, "Sem código pronto", "o tutor recusa e devolve uma pergunta")
    footer(s, 7)
    notes(s, "Rafael Santos",
          "A proposta se apoia no construcionismo de Papert: o estudante aprende construindo, por isso cada "
          "trilha termina em um projeto. Com Ausubel, partimos do que o público já sabe, como consumir APIs. O "
          "tutor segue a ideia de zona de desenvolvimento proximal, de Vygotsky, e de andaimento, de Wood, Bruner "
          "e Ross: as dicas têm três níveis e o apoio não substitui o raciocínio. Na tela, o marcador 1 mostra os "
          "três níveis de dica e o 2 a recusa de entregar código pronto. O feedback por critério se apoia em "
          "Hattie e Timperley, os objetivos seguem a Taxonomia de Bloom revisada e o conteúdo toma como "
          "referência o marco da UNESCO de 2024.")


def s_requirements(prs):
    s = light_slide(prs)
    header(s, "02 · Principais requisitos", "Principais requisitos",
           "17 funcionais e 10 não funcionais; os 11 essenciais formam o ciclo completo")
    rfs = [("RF01", "Login com perfis", "01"), ("RF04", "Trilhas e módulos", "02 03"),
           ("RF05", "Desafios práticos", "04"), ("RF06", "Especificação antes do código", "04"),
           ("RF07", "Execução com IA", "05"), ("RF08", "Tutor com dicas graduais", "05"),
           ("RF09", "Avaliação e feedback", "06"), ("RF10", "Diário de decisões", "07"),
           ("RF11", "Turmas e atribuição", "08 09"), ("RF12", "Painel da turma", "10"),
           ("RF17", "Cota de uso", "11")]
    key = {"RF06", "RF08", "RF17"}
    gx, gw = M, 7.25
    cols, gap = 4, 0.16
    tw = (gw - (cols - 1) * gap) / cols
    th = 0.98
    y0 = CT + 0.12
    text(s, gx, y0 - 0.02, gw, 0.24, [[("ESSENCIAIS", {"bold": True, "color": INK}), "   →  tela do protótipo"]],
         size=9.5, font=MONO, color=INK2, spc=1)
    y0 += 0.36
    for k, (rid, nm, tela) in enumerate(rfs):
        x = gx + (k % cols) * (tw + gap)
        y = y0 + (k // cols) * (th + gap)
        hi = rid in key
        if hi:
            box(s, x, y, tw, th, fill=PRI, radius=0.12, shade=dict(blur=10, dist=3, alpha=18))
        else:
            box(s, x, y, tw, th, fill=CARD, line=LINE, radius=0.12)
        text(s, x + 0.16, y + 0.13, 0.9, 0.22, rid, size=10.5, font=MONO, bold=True,
             color="FFFFFF" if hi else PRI)
        text(s, x + tw - 1.0, y + 0.13, 0.84, 0.22, "T" + tela.replace(" ", " T"), size=9, font=MONO,
             color="C9D3FF" if hi else INK2, align="r")
        text(s, x + 0.16, y + 0.42, tw - 0.3, 0.5, nm, size=12.5, bold=hi, color="FFFFFF" if hi else INK,
             spacing=0.95)
    # regras-chave
    rx = gx + gw + 0.4
    rw = W - M - rx
    rules = [("lock", "Especificação antes do código", "A implementação só abre depois do envio", "RF06"),
             ("lightbulb", "Tutor sem solução pronta", "Orienta por perguntas e dicas graduais", "RF08"),
             ("gauge", "Cota em dois níveis", "Teto da turma e limite por estudante", "RF17 · RNF07")]
    ry = y0
    rh = (3 * th + 2 * gap - 2 * 0.16) / 3
    for ic, t, d, tag in rules:
        card(s, rx, ry, rw, rh)
        icon_badge(s, ic, rx + 0.2, ry + (rh - 0.52) / 2, 0.52)
        text(s, rx + 0.88, ry + 0.1, rw - 1.0, rh - 0.2, [[(tag, {"font": MONO, "bold": True, "size": 9,
                                                                "color": PRI, "spc": 0.5})],
                                                        [(t, {"bold": True, "size": 14})],
                                                        [(d, {"size": 12, "color": INK2})]], anchor="m",
             after=1, spacing=1.0)
        ry += rh + 0.16
    # não funcionais
    ny = y0 + 3 * th + 2 * gap + 0.32
    text(s, M, ny, 1.9, 0.5, "NÃO FUNCIONAIS", size=9.5, font=MONO, bold=True, color=INK2, anchor="m", spc=1)
    nfr = [("languages", "Português e glossário", False), ("shield-check", "LGPD", False),
           ("box", "Execução isolada", False), ("wifi-off", "Offline: desejável", True)]
    nx = M + 1.95
    nw = (W - M - nx - 3 * 0.16) / 4
    for ic, t, opt in nfr:
        b = box(s, nx, ny, nw, 0.5, fill=None if opt else CARD, line="AEB3BF" if opt else LINE, radius=0.25,
                dash=opt)
        icon(s, ic, INK2 if opt else PRI, nx + 0.2, ny + 0.12, 0.26)
        text(s, nx + 0.56, ny, nw - 0.6, 0.5, t, size=12.5, color=INK2 if opt else INK, anchor="m")
        nx += nw + 0.16
    footer(s, 8)
    notes(s, "Davi Guilherme",
          "Definimos 17 requisitos funcionais e 10 não funcionais e os dividimos em essenciais e desejáveis. São "
          "essenciais os que formam o ciclo completo: login, trilhas, desafios, especificação antes do código, "
          "execução com IA, tutor, avaliação, diário, turmas, painel e cota. Cada cartão mostra a tela do "
          "protótipo que atende o requisito; a tabela de rastreabilidade completa está na documentação. "
          "Corrigimos uma inconsistência da Etapa II: a cota agora tem um teto da turma e um limite por estudante "
          "dentro dele. Também deixamos claro que o acesso offline é desejável, não obrigatório.")


def diagram_slide(prs, n, eyebrow, title, img, crop_px, points, speaker, speech):
    s = light_slide(prs)
    header(s, eyebrow, title)
    y, h = 1.78, 5.1
    card(s, M, y, CW, h, radius=0.18)
    with Image.open(img) as im:
        iw_px, ih_px = im.size
    l, t, r, b = crop_px
    ratio = (r - l) / (b - t)
    pad = 0.2
    ih = h - 2 * pad
    iw = ih * ratio
    nw = 3.45
    maxw = CW - nw - 2 * pad - 0.35
    if iw > maxw:
        iw = maxw
        ih = iw / ratio
    ix, iy = M + pad, y + (h - ih) / 2
    picture(s, img, ix, iy, iw, ih, crop=(l / iw_px, t / ih_px, 1 - r / iw_px, 1 - b / ih_px),
            name="Diagrama")
    sx = ix + iw + 0.3
    box(s, sx, y + 0.35, 0.012, h - 0.7, fill=LINE)
    tx = sx + 0.32
    tw = M + CW - tx - 0.3
    ty = y + 0.45
    for k, (head, body) in enumerate(points, 1):
        text(s, tx, ty, tw, 0.24, f"0{k}", size=10, font=MONO, bold=True, color=PRI)
        paras = [[(head, {"bold": True, "size": 15})]]
        if body:
            paras.append([(body, {"size": 12.5, "color": INK2})])
        tb = text(s, tx, ty + 0.27, tw, 1.0, paras, after=3, spacing=1.05)
        ty += 1.5
    footer(s, n)
    notes(s, speaker, speech)
    return s


def s_usecases(prs):
    diagram_slide(prs, 9, "03 · Modelagem", "Modelagem: casos de uso", MODEL / "casos-de-uso.png",
                  (110, 70, 3530, 2520),
                  [("Quatro atores", "Estudante, Professor, Monitor e o Serviço de IA (secundário)"),
                   ("UC03 inclui UC04 e UC05", "e o UC06, pedir dica, estende o UC03"),
                   ("Só os essenciais", "Os casos de uso cobrem os requisitos essenciais")],
                  "Rafael Santos",
                  "O diagrama tem três atores humanos, estudante, professor e monitor, e um ator secundário, o serviço "
                  "de IA, acionado ao executar código e ao pedir dica. Modelamos só os casos de uso dos requisitos "
                  "essenciais. Resolver desafio, o UC03, inclui escrever a especificação e executar código com IA, "
                  "porque não se resolve um desafio sem os dois. Solicitar dica ao tutor, o UC06, estende o UC03, já "
                  "que a dica é opcional e o estudante a aciona quando precisa. A documentação descreve em detalhe "
                  "seis deles.")


def s_der(prs):
    diagram_slide(prs, 10, "03 · Modelagem", "Modelagem: DER", MODEL / "der.png", (0, 0, 4206, 2500),
                  [("15 entidades, 4 blocos", "Pessoas, conteúdo, trabalho do estudante e uso da IA"),
                   ("ENTREGA no centro", "Liga atribuição, critérios, dicas do tutor e diário"),
                   ("COTA e USO_MODELO", "Sustentam a regra de limites")],
                  "Pedro Yutaro",
                  "O modelo tem quinze entidades. Pessoas e turmas ficam em USUARIO, TURMA e MATRICULA. O conteúdo "
                  "está em TRILHA, MODULO e DESAFIO, com CRITERIO para a avaliação. O trabalho do estudante passa por "
                  "ATRIBUICAO, ENTREGA e RESULTADO_CRITERIO. O uso da IA aparece em INTERACAO_TUTOR, REGISTRO_DIARIO, "
                  "COTA e USO_MODELO. A entrega é o centro: liga a atribuição, o estudante, os resultados por "
                  "critério, as dicas do tutor e o diário. A COTA guarda o teto da turma e o limite por estudante, e "
                  "o USO_MODELO registra o consumo.")


def s_design(prs):
    s = light_slide(prs)
    header(s, "03 · Decisões de design", "Decisões de design")
    bw = 7.3
    rect = browser(s, shot("04-especificacao"), M, CT - 0.25, bw, url="agentlab.app/desafio/especificacao")
    markers(s, "04-especificacao", rect)
    rx = M + bw + 0.45
    rw = W - M - rx
    rows = [("languages", "Português e linguagem simples", "Glossário para os termos em inglês", None),
            ("accessibility", "Acessibilidade", "Contraste, rótulos e teclado, segundo a WCAG 2.1", None),
            ("lock", "Especificação antes do código", "Abas bloqueadas (1) até enviar as 4 seções da especificação (2)", (1, 2)),
            ("flask-conical", "IA e correção simuladas", "Respostas, saída e testes são dados pré-definidos", None)]
    y = CT - 0.15
    rh = 1.1
    for ic, t, d, mk in rows:
        hi = mk is not None
        if hi:
            box(s, rx - 0.18, y - 0.14, rw + 0.18, rh + 0.08, fill=MARK_SOFT, radius=0.14)
        icon_badge(s, ic, rx, y, 0.52, fill=MARK if hi else PRI_SOFT, color="FFFFFF" if hi else PRI)
        text(s, rx + 0.72, y - 0.03, rw - 0.78, rh, [[(t, {"bold": True, "size": 15})],
                                                   [(d, {"size": 12.5, "color": INK2})]], after=2, spacing=1.05)
        y += rh + 0.18
    footer(s, 11)
    notes(s, "Davi Guilherme",
          "Todo o protótipo está em português, com glossário para os termos em inglês e mensagens que dizem o que "
          "fazer a seguir. Cuidamos de contraste, rótulos e navegação por teclado, seguindo a WCAG 2.1, mas a "
          "conformidade completa fica para depois. A decisão central aparece nesta tela: as abas de "
          "implementação, resultado e diário ficam bloqueadas, marcador 1, até o estudante preencher e enviar as "
          "seções da especificação, marcador 2. Vale deixar claro que a IA e a correção são simuladas: as "
          "respostas do tutor, a saída do código e os testes são dados pré-definidos.")


def s_demo(prs):
    s = light_slide(prs)
    header(s, "03 · Demonstração", "Demonstração do protótipo")
    student = [("01-login", "Login"), ("02-inicio", "Início"), ("03-modulo", "Módulo"),
               ("04-especificacao", "Especificação"), ("05-ambiente-tutor", "Tutor"), ("06-resultado", "Resultado"),
               ("07-diario", "Diário")]
    teacher = [("08-turmas", "Turmas"), ("09-atribuir", "Atribuir"), ("10-painel", "Painel"), ("11-cota", "Cota")]
    gap = 0.16
    tw = (CW - 6 * gap) / 7

    def row(items, y, label, who, color, start):
        chip = box(s, M, y, 0.0 + 1.25, 0.32, fill=color, radius=0.16)
        text(s, 0, 0, 0, 0, label.upper(), size=9.5, font=MONO, bold=True, color="FFFFFF", align="c",
             anchor="m", shape=chip, spc=1)
        text(s, M + 1.4, y, 4, 0.32, who, size=12.5, color=INK2, anchor="m")
        ty = y + 0.5
        for k, (img, cap) in enumerate(items):
            x = M + k * (tw + gap)
            p = shot(img)
            th = (tw - 0.06) / img_ratio(p)
            box(s, x, ty, tw, th + 0.16, fill=CARD, line="D9DCE3", radius=0.06,
                shade=dict(blur=8, dist=2, alpha=10))
            for i in range(3):
                box(s, x + 0.07 + i * 0.06, ty + 0.045, 0.035, 0.035, fill="D3D6DD", kind=MSO_SHAPE.OVAL)
            picture(s, p, x + 0.03, ty + 0.13, tw - 0.06, th)
            text(s, x, ty + th + 0.26, tw, 0.26, [[(f"{start + k:02d} ", {"font": MONO, "bold": True,
                                                                         "color": color}), cap]], size=12)
        return ty + th + 0.6

    y2 = row(student, CT + 0.1, "Estudante", "Davi conduz", PRI, 1)
    row(teacher, y2 + 0.2, "Professor", "Rafael conduz", TUTOR, 8)
    ix = M + 4 * (tw + gap) + 0.15
    iy = y2 + 0.2 + 0.5
    iw = W - M - ix
    info = card(s, ix, iy, iw, 1.28, fill=CARD)
    icon(s, "mouse-pointer-click", PRI, ix + 0.25, iy + 0.25, 0.34)
    text(s, ix + 0.8, iy + 0.2, iw - 1.0, 1.0,
         [[("Pedro opera os cliques", {"bold": True, "size": 14})],
          [("IA e correção são simuladas. Plano B: as telas 01 a 11 em sequência.", {"size": 12.5,
                                                                                    "color": INK2})]],
         after=3, spacing=1.05)
    footer(s, 12)
    notes(s, "Davi Guilherme (estudante) e Rafael Santos (professor), com Pedro Yutaro nos cliques",
          "Davi: vamos entrar como estudante, aceitar o consentimento e ver a trilha, o módulo com glossário e o "
          "desafio de triagem de chamados. Escrevo a especificação, o ambiente é liberado, rodo o código e peço "
          "dicas. Se peço o código pronto, o tutor recusa e devolve uma pergunta. Envio a entrega, vejo a nota "
          "preliminar, os testes e os critérios de uso crítico, e registro uma decisão no diário.\n"
          "Rafael: agora como professor, crio uma turma, atribuo o desafio com prazo, abro o painel da turma e "
          "defino o teto de cota e o limite por estudante. O monitor vê o mesmo painel, só para leitura.\n"
          "Se o protótipo falhar, usar as imagens 01 a 11 em sequência.")


def s_next(prs):
    s = dark_slide(prs, "section")
    header(s, "03 · Próximos passos", "Próximos passos", dark=True)
    lw = 5.3
    steps = [("Ampliar", "Diagnóstico inicial, comentários, fórum, portfólio e roteiros de aula"),
             ("Integrar", "Modelos reais e correção automática"),
             ("Validar", "Com um professor e uma turma")]
    y = CT - 0.1
    for k, (t, d) in enumerate(steps, 1):
        text(s, M, y, 0.6, 0.3, f"0{k}", size=12, font=MONO, bold=True, color=DPRI)
        text(s, M + 0.65, y - 0.04, lw - 0.65, 0.95, [[(t, {"bold": True, "size": 18, "color": DINK})],
                                                     [(d, {"size": 14, "color": DINK2})]], after=3,
             spacing=1.05)
        y += 1.08
    text(s, M, 5.55, lw, 0.9, "Perguntas?", size=44, bold=True, color=DINK, spc=-1.2)
    bx = M + lw + 0.5
    bw = W - M - bx
    rect = browser(s, shot("10-painel", dark=True), bx, CT - 0.25, bw, dark=True, url="agentlab.app/painel")
    markers(s, "10-painel", rect)
    ly = rect[1] + rect[3] + 0.32
    half = (bw - 0.2) / 2
    legend_item(s, 1, bx, ly, half, "Quem precisa de atenção", "inatividade, cota ou dependência do tutor",
                dark=True)
    legend_item(s, 2, bx + half + 0.2, ly, half, "Conceitos com mais erro", "o que retomar em aula", dark=True)
    footer(s, 13, dark=True)
    notes(s, "Pedro Yutaro",
          "Como próximos passos, queremos incluir o diagnóstico inicial, os comentários, o fórum, o portfólio e "
          "os roteiros de aula, que ficaram como desejáveis. Também falta integrar modelos reais e a correção "
          "automática, e validar a proposta com um professor e uma turma. Na tela, o painel que o professor usa: "
          "quem precisa de atenção e os conceitos com mais erro. Obrigado, ficamos à disposição para perguntas.")


def build():
    prs = Presentation()
    prs.slide_width, prs.slide_height = I(W), I(H)
    apply_theme(prs)
    prs.core_properties.title = "AgentLab: aprender a integrar IA ao software com critério"
    prs.core_properties.author = "Davi Guilherme, Rafael Santos e Pedro Yutaro"
    prs.core_properties.subject = "Informática Aplicada à Educação I · AP1"

    s_cover(prs)                                                    # 0
    s_divider(prs, 0, ["Pedro"], "slides 2 a 4")                    # 1
    s_problem(prs); s_evidence(prs); s_solutions(prs)               # 2-4
    s_divider(prs, 1, ["Rafael", "Davi"], "slides 5 a 8")           # 5
    s_audience(prs); s_objective(prs); s_foundations(prs); s_requirements(prs)   # 6-9
    s_divider(prs, 2, ["Rafael", "Pedro", "Davi"], "slides 9 a 13")  # 10
    s_usecases(prs); s_der(prs); s_design(prs); s_demo(prs); s_next(prs)         # 11-15
    add_sections(prs, [("Abertura", [0]), ("01 O problema", [1, 2, 3, 4]),
                       ("02 A proposta", [5, 6, 7, 8, 9]), ("03 Modelagem e protótipo", list(range(10, 16)))])
    prs.save(OUT)
    print(f"ok: {OUT}  ({len(prs.slides)} slides; paleta: {PAL_SRC})")


if __name__ == "__main__":
    build()
