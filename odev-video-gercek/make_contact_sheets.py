"""Build labeled visual contact sheets of all downloaded stakeholder photo candidates."""
import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.abspath(__file__))
CAND_DIR = os.path.join(BASE, "photos", "candidates")
OUT_DIR = os.path.join(BASE, "build", "sheets")
os.makedirs(OUT_DIR, exist_ok=True)

FONT = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 20)
SLUGS = sorted(d for d in os.listdir(CAND_DIR) if os.path.isdir(os.path.join(CAND_DIR, d)))

# Split into 3 compact readable sheets (5 folders per sheet max)
TW, TH = 300, 190
LABEL_H = 34
PAD = 12

for s_idx in range(0, len(SLUGS), 5):
    group = SLUGS[s_idx:s_idx + 5]
    max_cols = 0
    rows = []
    for sl in group:
        sdir = os.path.join(CAND_DIR, sl)
        files = sorted(f for f in os.listdir(sdir) if f.lower().endswith((".jpg", ".jpeg", ".png")))[:6]
        max_cols = max(max_cols, len(files), 1)
        rows.append((sl, sdir, files))

    W = 190 + max_cols * (TW + PAD) + PAD
    H = len(rows) * (TH + LABEL_H + PAD) + PAD
    sheet = Image.new("RGB", (W, H), (14, 24, 38))
    d = ImageDraw.Draw(sheet)

    for r_i, (sl, sdir, files) in enumerate(rows):
        y0 = PAD + r_i * (TH + LABEL_H + PAD)
        d.text((16, y0 + TH // 2 - 12), f"{sl}\n({len(files)} img)", font=FONT, fill=(232, 206, 148))
        for c_i, fn in enumerate(files):
            x0 = 190 + c_i * (TW + PAD)
            p = os.path.join(sdir, fn)
            try:
                im = Image.open(p).convert("RGB")
                ow, oh = im.size
                im.thumbnail((TW, TH), Image.Resampling.LANCZOS)
                sheet.paste(im, (x0 + (TW - im.width) // 2, y0 + (TH - im.height) // 2))
                d.rectangle([x0, y0, x0 + TW, y0 + TH], outline=(76, 195, 217), width=1)
                d.text((x0 + 6, y0 + TH + 6), f"{fn} ({ow}x{oh})", font=FONT, fill=(240, 244, 248))
            except Exception:
                d.text((x0 + 6, y0 + 20), f"ERR {fn}", font=FONT, fill=(255, 100, 100))

    out_p = os.path.join(OUT_DIR, f"sheet_{s_idx // 5 + 1}.jpg")
    sheet.save(out_p, "JPEG", quality=88)
    print(f"Saved {out_p} ({W}x{H})")
