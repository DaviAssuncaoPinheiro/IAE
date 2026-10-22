"""Rasteriza assets/icons/svg/*.svg em assets/icons/*.png (requer: pip install cairosvg)."""
import pathlib, cairosvg
d = pathlib.Path(__file__).parent / "assets" / "icons"
for svg in sorted((d / "svg").glob("*.svg")):
    cairosvg.svg2png(url=str(svg), write_to=str(d / (svg.stem + ".png")), output_width=256, output_height=256)
print("ok")

# Marca do AgentLab (copiada de prototipo/src/components/app/brand.tsx: "blob" laranja sorridente)
LOGO = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="256" height="256">
<path d="M20 3c9.5 0 17 6.8 17 16.4C37 29.7 29.8 37 20 37S3 30.2 3 20.5C3 10.6 10.4 3 20 3Z" fill="#f2772a"/>
<path d="M11 9c3-2.6 6.6-3.6 10-3.4" stroke="#ffcaa5" stroke-width="2.4" stroke-linecap="round" fill="none"/>
<g transform="translate(20 21) scale(0.9)" fill="none" stroke="#3d1a07" stroke-width="2.4" stroke-linecap="round">
<path d="M-9 -2 q3 3.2 6 0"/><path d="M3 -2 q3 3.2 6 0"/><path d="M-4 6 q4 3.6 8 0"/></g></svg>"""
cairosvg.svg2png(bytestring=LOGO.encode(), write_to=str(d.parent / "logo-mark.png"), output_width=256, output_height=256)
print("logo ok")
