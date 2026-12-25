"""Hoja de contacto para revisar las fotos sobre hueso y sobre rojo."""
import os, sys
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', '..', 'apps', 'web', 'public', 'fotos')
names = sys.argv[2:] or sorted(f[:-5] for f in os.listdir(D) if f.endswith('.webp'))
cols = 4; t = 300
rows = (len(names) + cols - 1) // cols
sheet = Image.new('RGB', (cols * t, rows * t), (247, 240, 230))
for i, n in enumerate(names):
    im = Image.open(os.path.join(D, n + '.webp')).convert('RGBA').resize((t, t), Image.LANCZOS)
    bg = Image.new('RGBA', (t, t), (200, 38, 28, 255) if (i // cols + i) % 2 else (247, 240, 230, 255))
    bg.alpha_composite(im)
    sheet.paste(bg.convert('RGB'), ((i % cols) * t, (i // cols) * t))
sheet.save(sys.argv[1], quality=88)
