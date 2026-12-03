from PIL import Image, ImageDraw, ImageFont
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def icon(n, name):
    im = Image.new("RGB", (n, n), "#EEF0F3")
    d = ImageDraw.Draw(im)
    for y in range(n):
        t = y / n
        d.line([(0, y), (n, y)], fill=(int(198 - 42 * t), int(216 - 31 * t), int(246 - 14 * t)))
    r = int(n * 0.30)
    cx, cy = n // 2, int(n * 0.44)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#E3F76A", outline="#7A9600", width=max(2, n // 96))
    try:
        f = ImageFont.truetype("arialbd.ttf", int(n * 0.20))
        f2 = ImageFont.truetype("arialbd.ttf", int(n * 0.105))
    except Exception:
        f = f2 = ImageFont.load_default()
    d.text((cx, cy), "HKT", font=f, fill="#14233F", anchor="mm")
    d.text((cx, int(n * 0.86)), "PHUKET RUN", font=f2, fill="#14233F", anchor="mm")
    im.save(os.path.join(ROOT, name))

icon(192, "icon-192.png")
icon(512, "icon-512.png")
icon(180, "apple-touch-icon.png")
print("icons ok")
