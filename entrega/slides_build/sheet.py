"""Monta uma folha de contato com os slides renderizados. Uso: python3 sheet.py pasta saida.jpg [colunas]"""
import glob, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
fs = sorted(glob.glob(f"{d}/s-*.jpg"))
tw, th, gap = 640, 360, 16
rows = (len(fs) + cols - 1) // cols
g = Image.new("RGB", (cols * (tw + gap) + gap, rows * (th + gap + 22) + gap), "#E9EBF0")
dr = ImageDraw.Draw(g)
for k, f in enumerate(fs):
    x, y = gap + (k % cols) * (tw + gap), gap + (k // cols) * (th + gap + 22)
    g.paste(Image.open(f).resize((tw, th)), (x, y + 22))
    dr.text((x, y + 4), f"{k + 1}", fill="#333")
g.save(out, quality=86)
print(out)
