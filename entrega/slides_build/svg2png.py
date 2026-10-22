"""Rasteriza assets/icons/svg/*.svg em assets/icons/*.png (requer: pip install cairosvg)."""
import pathlib, cairosvg
d = pathlib.Path(__file__).parent / "assets" / "icons"
for svg in sorted((d / "svg").glob("*.svg")):
    cairosvg.svg2png(url=str(svg), write_to=str(d / (svg.stem + ".png")), output_width=256, output_height=256)
print("ok")

# Marca do AgentLab (copiada de prototipo/src/components/app/brand.tsx: quadrado em gradiente + frasco)
LOGO = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="256" height="256">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#4E73F6"/><stop offset="0.55" stop-color="#3435D1"/><stop offset="1" stop-color="#5325AF"/></linearGradient></defs>
<rect width="32" height="32" rx="9" fill="url(#g)"/>
<g transform="translate(6.08 6.08) scale(0.827)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
<path d="M9 3h6M10 3v5.2L5.2 16.8A2.2 2.2 0 0 0 7.1 20h9.8a2.2 2.2 0 0 0 1.9-3.2L14 8.2V3"/>
<path d="M7.8 14.5h8.4" opacity="0.55"/><path d="M17.5 2.5v3M16 4h3" stroke-width="1.6"/></g></svg>"""
cairosvg.svg2png(bytestring=LOGO.encode(), write_to=str(d.parent / "logo-mark.png"), output_width=256, output_height=256)
print("logo ok")
