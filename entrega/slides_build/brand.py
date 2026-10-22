"""Lê a paleta do protótipo (prototipo/src/index.css, tokens oklch no formato shadcn) e converte para hex.

Se o arquivo não existir ou um token sumir, usa o valor padrão abaixo (paleta do redesign, out/2026).
"""
import math, pathlib, re

CSS = pathlib.Path(__file__).resolve().parents[2] / "prototipo" / "src" / "index.css"

DEFAULTS = {'dark': {'background': '111317',
          'brand-ink': 'A8C2FF',
          'brand-soft': '1F2B51',
          'card': '18191F',
          'danger': 'FB817F',
          'foreground': 'EFF0F4',
          'hint-1': '6DCAF8',
          'hint-1-soft': '0E3243',
          'hint-2': 'F0BE67',
          'hint-2-soft': '3F2C10',
          'hint-3': 'FF8FA6',
          'hint-3-soft': '49222A',
          'muted': '212328',
          'muted-foreground': 'A4A7B1',
          'primary': '7699FB',
          'secondary': '24262C',
          'streak': 'FF8D39',
          'streak-soft': '482711',
          'success': '5CCB89',
          'success-soft': '143320',
          'tutor': 'B89EFF',
          'tutor-soft': '31254D'},
 'light': {'background': 'FDFDFE',
           'border': 'E2E4E9',
           'brand-ink': '2238B8',
           'brand-soft': 'E7F0FF',
           'card': 'FFFFFF',
           'danger': 'C21725',
           'foreground': '141720',
           'hint-1': '0074A6',
           'hint-1-soft': 'DDF4FF',
           'hint-2': '9A5A00',
           'hint-2-soft': 'FFF2CE',
           'hint-3': 'C61E58',
           'hint-3-soft': 'FFEAED',
           'muted': 'F2F4F7',
           'muted-foreground': '5C606C',
           'primary': '324FDB',
           'secondary': 'F1F3F7',
           'streak': 'F87103',
           'streak-soft': 'FFECD8',
           'success': '007840',
           'success-soft': 'DCF9E5',
           'tutor': '7640D2',
           'tutor-soft': 'F3EEFF'}}


def oklch_to_hex(L, C, H):
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l_ = L + 0.3963377774 * a + 0.2158037573 * b
    m_ = L - 0.1055613458 * a - 0.0638541728 * b
    s_ = L - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    rgb = (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
           -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
           -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    out = []
    for c in rgb:
        c = max(0.0, min(1.0, c))
        c = 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
        out.append(round(c * 255))
    return "%02X%02X%02X" % tuple(out)


def _block(css, selector):
    m = re.search(re.escape(selector) + r"\s*\{(.*?)\n\}", css, re.S)
    return m.group(1) if m else ""


def _parse(block):
    vals = {}
    for name, val in re.findall(r"--([\w-]+)\s*:\s*([^;]+);", block):
        val = val.strip()
        m = re.match(r"oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$", val)
        if m:
            vals[name] = oklch_to_hex(*map(float, m.groups()))
        elif re.match(r"#[0-9a-fA-F]{6}$", val):
            vals[name] = val[1:].upper()
    return vals


def load():
    pal = {k: dict(v) for k, v in DEFAULTS.items()}
    source = "padrão embutido"
    try:
        css = CSS.read_text(encoding="utf-8")
        light, dark = _parse(_block(css, ":root")), _parse(_block(css, ".dark"))
        if "primary" in light:
            pal["light"].update(light)
            pal["dark"].update(dark)
            source = str(CSS)
    except OSError:
        pass
    return pal, source


if __name__ == "__main__":
    p, src = load()
    print(src)
    for mode in p:
        print(mode, {k: p[mode][k] for k in sorted(p[mode]) if not k.startswith(("chart", "sidebar", "code"))})
