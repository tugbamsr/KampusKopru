"""Render a broadcast-grade 1080x1920 vertical Reels/Shorts MP4 video for BŞEÜ YBS."""
import json
import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS_DIR = os.path.join(BASE_DIR, "assets")
AUDIO_DIR = os.path.join(BASE_DIR, "audio")
BUILD_DIR = os.path.join(BASE_DIR, "build")
OUT_MP4 = os.path.join(BASE_DIR, "BSEU_YBS_Dis_Paydaslar_Reels_Shorts.mp4")

os.makedirs(BUILD_DIR, exist_ok=True)

W, H = 1080, 1920
FPS = 30
XFADE = 0.45  # cross-dissolve duration in seconds

# BŞEÜ-inspired prestige palette
NAVY = (11, 26, 42)         # #0B1A2A
NAVY_MID = (18, 42, 62)     # #122A3E
SLATE = (45, 93, 115)       # #2D5D73 (Pantone 7698C inspired)
TEAL = (76, 195, 217)       # #4CC3D9
GOLD = (201, 164, 92)       # #C9A45C (Pantone 871C inspired)
GOLD_LIGHT = (232, 206, 148)
IVORY = (248, 249, 250)     # #F8F9FA
SILVER = (200, 214, 224)    # #C8D6E0

# Fonts (Windows Turkish-complete TTFs)
FONT_DISPLAY = r"C:\Windows\Fonts\bahnschrift.ttf"
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REG = r"C:\Windows\Fonts\segoeui.ttf"


def get_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


# Preload commonly used fonts
F_HERO = get_font(FONT_DISPLAY, 92)
F_TITLE = get_font(FONT_DISPLAY, 76)
F_TITLE_SM = get_font(FONT_DISPLAY, 64)
F_QUOTE = get_font(FONT_DISPLAY, 70)
F_STAT_BIG = get_font(FONT_DISPLAY, 68)
F_STAT_LBL = get_font(FONT_BOLD, 26)
F_CARD_T = get_font(FONT_BOLD, 34)
F_CARD_S = get_font(FONT_REG, 26)
F_BADGE = get_font(FONT_BOLD, 30)
F_PILL = get_font(FONT_BOLD, 24)
F_PILL_SM = get_font(FONT_BOLD, 22)
F_SUB = get_font(FONT_BOLD, 35)
F_URL = get_font(FONT_BOLD, 28)
F_NODE = get_font(FONT_BOLD, 28)
F_CTA_BIG = get_font(FONT_DISPLAY, 86)


def ease_out_cubic(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def ease_in_out_sine(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return -(math.cos(math.pi * x) - 1.0) / 2.0


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def ffprobe_duration(path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        capture_output=True, text=True, check=True,
    )
    return float(res.stdout.strip())


def load_bg_image(filename: str) -> Image.Image:
    """Load, cover-crop to 1080x1920 + 18% zoom margin for crisp Ken Burns."""
    target_w = int(W * 1.18)
    target_h = int(H * 1.18)
    path = os.path.join(ASSETS_DIR, filename)
    img = Image.open(path).convert("RGB")
    sw, sh = img.size
    scale = max(target_w / sw, target_h / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    img = img.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - target_w) // 2
    top = (nh - target_h) // 2
    return img.crop((left, top, left + target_w, top + target_h))


def build_cta_background() -> Image.Image:
    """Create a rich, bespoke midnight-navy & teal architectural gradient canvas."""
    y_grid, x_grid = np.mgrid[0:H, 0:W].astype(np.float32)
    ny = y_grid / H
    nx = x_grid / W

    # Diagonal navy -> slate radial glow
    r_glow = np.sqrt(((nx - 0.5) * 1.25) ** 2 + ((ny - 0.36) * 0.95) ** 2)
    glow = np.clip(1.0 - r_glow * 1.45, 0.0, 1.0) ** 2.0

    # Secondary subtle gold ambient haze at bottom-center
    r_gold = np.sqrt(((nx - 0.5) * 1.4) ** 2 + ((ny - 0.72) * 1.1) ** 2)
    gold_glow = np.clip(1.0 - r_gold * 1.7, 0.0, 1.0) ** 2.4

    r = NAVY[0] * (1 - glow) + SLATE[0] * glow + GOLD[0] * gold_glow * 0.14
    g = NAVY[1] * (1 - glow) + SLATE[1] * glow + GOLD[1] * gold_glow * 0.12
    b = NAVY[2] * (1 - glow) + (SLATE[2] + 22) * glow + GOLD[2] * gold_glow * 0.06

    # Slight vertical vignette
    vig = 1.0 - 0.25 * np.abs(ny - 0.45) * 2.0
    rgb = np.stack([r * vig, g * vig, b * vig], axis=2)
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    img = Image.fromarray(rgb, mode="RGB").convert("RGBA")

    # Subtle architectural grid lines
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    for gx in range(0, W + 1, 90):
        d.line([(gx, 0), (gx, H)], fill=(76, 195, 217, 14), width=1)
    for gy in range(0, H + 1, 90):
        d.line([(0, gy), (W, gy)], fill=(76, 195, 217, 14), width=1)

    # Subtle concentric emblem rings centered behind logo
    cx, cy = W // 2, 540
    for rad, alpha in [(190, 42), (270, 26), (370, 16)]:
        d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=(201, 164, 92, alpha), width=2)

    # Fine outer editorial border frame
    d.rounded_rectangle([42, 68, W - 42, H - 68], radius=38, outline=(201, 164, 92, 68), width=2)
    return Image.alpha_composite(img, overlay).convert("RGB")


def make_scrim_overlay() -> Image.Image:
    """Reusable top + bottom dark gradient scrim for AAA typography contrast."""
    y = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    # Top scrim: strong at top fading to 0 by 40%
    top_a = np.clip((0.42 - y) / 0.42, 0, 1) ** 1.65 * 0.72
    # Mid gentle tint so vibrant photos never fight white text
    mid_a = np.full_like(y, 0.14)
    # Bottom scrim: starts rising around 54%, strong near 82%-100%
    bot_a = np.clip((y - 0.50) / 0.44, 0, 1) ** 1.55 * 0.84
    alpha = np.clip(np.maximum(np.maximum(top_a, bot_a), mid_a), 0, 0.90)
    alpha_u8 = (np.repeat(alpha, W, axis=1) * 255).astype(np.uint8)
    rgba = np.zeros((H, W, 4), dtype=np.uint8)
    rgba[:, :, 0] = NAVY[0]
    rgba[:, :, 1] = NAVY[1]
    rgba[:, :, 2] = NAVY[2]
    rgba[:, :, 3] = alpha_u8
    return Image.fromarray(rgba, mode="RGBA")


SCRIM = make_scrim_overlay()


def ken_burns(img: Image.Image, p: float, z0: float, z1: float, px0: float, py0: float, px1: float, py1: float) -> Image.Image:
    """Crop from slightly oversized canvas to exact WxH with smooth eased zoom/pan."""
    t = ease_in_out_sine(p)
    z = lerp(z0, z1, t)  # >= 1.0, <= 1.18
    iw, ih = img.size
    crop_w = W * (1.18 / z)
    crop_h = H * (1.18 / z)
    max_dx = iw - crop_w
    max_dy = ih - crop_h
    cx = max_dx * lerp(px0, px1, t)
    cy = max_dy * lerp(py0, py1, t)
    cropped = img.crop((cx, cy, cx + crop_w, cy + crop_h))
    return cropped.resize((W, H), Image.Resampling.BILINEAR)


def draw_text_shadow(draw: ImageDraw.ImageDraw, xy, text: str, font, fill, anchor="lt", align="left", spacing=8, shadow_alpha=155, shadow_off=(0, 4)):
    sx, sy = xy[0] + shadow_off[0], xy[1] + shadow_off[1]
    draw.multiline_text((sx, sy), text, font=font, fill=(6, 14, 24, shadow_alpha), anchor=anchor, align=align, spacing=spacing)
    draw.multiline_text(xy, text, font=font, fill=fill, anchor=anchor, align=align, spacing=spacing)


def text_size(draw: ImageDraw.ImageDraw, text: str, font):
    bbox = draw.textbbox((0, 0), text, font=font)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


def alpha_scale(rgba_color, factor: float):
    r, g, b, a = rgba_color
    return (r, g, b, int(max(0, min(255, round(a * factor)))))


def draw_glass_rect(draw: ImageDraw.ImageDraw, box, radius=24, fill=(14, 34, 52, 168), outline=(76, 195, 217, 110), width=2, opacity=1.0):
    draw.rounded_rectangle(
        box, radius=radius,
        fill=alpha_scale(fill, opacity),
        outline=alpha_scale(outline, opacity),
        width=width,
    )


def draw_pill(draw: ImageDraw.ImageDraw, x: float, y: float, text: str, font, fg=IVORY, bg=(14, 34, 52, 185), border=(201, 164, 92, 180), pad_x=24, pad_y=12, dot_color=None, center=False, opacity=1.0):
    tw, th = text_size(draw, text, font)
    dot_space = 22 if dot_color else 0
    pw = tw + pad_x * 2 + dot_space
    ph = th + pad_y * 2
    x0 = x - pw / 2 if center else x
    y0 = y
    draw_glass_rect(draw, [x0, y0, x0 + pw, y0 + ph], radius=ph // 2, fill=bg, outline=border, width=2, opacity=opacity)
    tx = x0 + pad_x + dot_space
    if dot_color:
        dr = 6
        cy = y0 + ph / 2
        draw.ellipse([x0 + pad_x - 2, cy - dr, x0 + pad_x - 2 + dr * 2, cy + dr], fill=alpha_scale((*dot_color, 255), opacity))
    draw.text((tx, y0 + ph / 2 - 2), text, font=font, fill=alpha_scale((*fg, 255), opacity), anchor="lm")
    return pw, ph


def wrap_words_to_chunks(text: str, max_words: int = 6, max_chars: int = 38):
    """Break Turkish narration into short, high-retention Reels subtitle chunks."""
    # Prefer natural sentence/clause punctuation first
    words = text.split()
    chunks = []
    cur = []
    for w in words:
        cur.append(w)
        joined = " ".join(cur)
        ends_punct = w[-1] in ".?!;:"
        ends_comma = w[-1] == "," and len(cur) >= 3
        if ends_punct or ends_comma or len(cur) >= max_words or len(joined) >= max_chars:
            chunks.append(joined)
            cur = []
    if cur:
        if chunks and len(cur) <= 2 and len(chunks[-1]) + len(" ".join(cur)) < max_chars + 10:
            chunks[-1] += " " + " ".join(cur)
        else:
            chunks.append(" ".join(cur))
    return chunks


def build_subtitle_timeline(display_text: str, audio_dur: float, start_offset: float):
    """Map subtitle chunks proportionally by character count across actual voiceover duration."""
    chunks = wrap_words_to_chunks(display_text, max_words=6, max_chars=38)
    total_chars = sum(len(c) for c in chunks)
    timeline = []
    cursor = start_offset
    for c in chunks:
        frac = len(c) / max(1, total_chars)
        dur = audio_dur * frac
        timeline.append((cursor, cursor + dur, c))
        cursor += dur
    return timeline


def wrap_lines(draw: ImageDraw.ImageDraw, text: str, font, max_w: int):
    words = text.split()
    lines = []
    cur = ""
    for w in words:
        cand = w if not cur else f"{cur} {w}"
        cw, _ = text_size(draw, cand, font)
        if cw <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_subtitle_bar(draw: ImageDraw.ImageDraw, text: str, local_t: float, seg_start: float, seg_end: float):
    """Render clean, bold Reels-style subtitle pill in the lower safe zone."""
    fade_in = ease_out_cubic((local_t - seg_start) / 0.14)
    fade_out = 1.0 - ease_out_cubic((local_t - (seg_end - 0.10)) / 0.10) if local_t > seg_end - 0.10 else 1.0
    op = min(fade_in, fade_out)
    if op <= 0.02:
        return
    lines = wrap_lines(draw, text, F_SUB, 860)
    line_heights = [text_size(draw, ln, F_SUB)[1] for ln in lines]
    max_lw = max(text_size(draw, ln, F_SUB)[0] for ln in lines)
    lh = 48
    total_h = lh * len(lines) + 28
    box_w = min(940, max(360, max_lw + 64))
    cx = W // 2
    y_bot = 1605  # safe above Reels/Shorts bottom UI
    y_slide = int((1.0 - fade_in) * 14)
    x0 = cx - box_w // 2
    y0 = y_bot - total_h + y_slide
    draw_glass_rect(
        draw, [x0, y0, x0 + box_w, y0 + total_h],
        radius=26,
        fill=(9, 20, 34, 212),
        outline=(201, 164, 92, 130),
        width=2,
        opacity=op,
    )
    ty = y0 + 18 + lh // 2 - 4
    for ln in lines:
        draw.text((cx, ty), ln, font=F_SUB, fill=alpha_scale((*IVORY, 255), op), anchor="mm")
        ty += lh


# Deterministic subtle floating particles for editorial polish
RNG = np.random.default_rng(2026)
PARTICLES = [
    {
        "x": float(RNG.uniform(40, W - 40)),
        "y0": float(RNG.uniform(0, H)),
        "speed": float(RNG.uniform(18, 46)),
        "r": float(RNG.uniform(1.8, 4.4)),
        "alpha": float(RNG.uniform(35, 95)),
        "gold": bool(RNG.random() < 0.48),
        "phase": float(RNG.uniform(0, 6.28)),
    }
    for _ in range(34)
]


def draw_particles(draw: ImageDraw.ImageDraw, global_t: float):
    for pt in PARTICLES:
        y = (pt["y0"] - pt["speed"] * global_t) % H
        x = pt["x"] + math.sin(global_t * 0.7 + pt["phase"]) * 14.0
        col = GOLD if pt["gold"] else TEAL
        a = int(pt["alpha"] * (0.65 + 0.35 * math.sin(global_t * 1.4 + pt["phase"])))
        r = pt["r"]
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(col[0], col[1], col[2], a))


def draw_brand_header(draw: ImageDraw.ImageDraw, opacity: float = 1.0):
    if opacity <= 0.02:
        return
    draw_pill(
        draw, 58, 128, "BŞEÜ  •  YBS",
        F_PILL_SM, fg=IVORY,
        bg=(11, 26, 42, 175),
        border=(201, 164, 92, 195),
        pad_x=20, pad_y=10,
        dot_color=GOLD,
        opacity=opacity,
    )


def draw_progress_bar(draw: ImageDraw.ImageDraw, frac: float):
    bar_x0, bar_x1 = 44, W - 44
    bar_y0, bar_y1 = 36, 44
    draw.rounded_rectangle([bar_x0, bar_y0, bar_x1, bar_y1], radius=4, fill=(255, 255, 255, 58))
    fw = int((bar_x1 - bar_x0) * max(0.0, min(1.0, frac)))
    if fw > 6:
        draw.rounded_rectangle([bar_x0, bar_y0, bar_x0 + fw, bar_y1], radius=4, fill=(*GOLD, 245))


# ---------------- SCENE OVERLAY RENDERERS ----------------

def overlay_scene1(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Hook: Kampüs duvarlarının ötesinde bir ekosistem."""
    e1 = ease_out_cubic(t / 0.55)
    e2 = ease_out_cubic((t - 0.18) / 0.65)
    e3 = ease_out_cubic((t - 0.55) / 0.55)

    draw_pill(
        draw, W // 2, 310 + int((1 - e1) * 24),
        "DİJİTAL ÇAĞDA MÜŞTERİ İLİŞKİLERİ",
        F_PILL_SM, fg=GOLD_LIGHT,
        bg=(11, 26, 42, 195),
        border=(201, 164, 92, 210),
        pad_x=26, pad_y=12,
        center=True, opacity=e1,
    )

    title_y = 408 + int((1 - e2) * 34)
    draw_text_shadow(
        draw, (W // 2, title_y),
        "Kampüs duvarlarının\nötesinde bir ekosistem",
        F_HERO, alpha_scale((*IVORY, 255), e2),
        anchor="ma", align="center", spacing=14,
    )

    # Gold accent sweep line
    line_w = int(260 * e3)
    cx = W // 2
    ly = 635
    if line_w > 4:
        draw.rounded_rectangle([cx - line_w // 2, ly, cx + line_w // 2, ly + 7], radius=4, fill=alpha_scale((*GOLD, 255), e3))

    # Subtle sub-tagline pill
    if t > 0.7:
        e4 = ease_out_cubic((t - 0.7) / 0.55)
        draw_pill(
            draw, W // 2, 682 + int((1 - e4) * 18),
            "Dış Paydaşlar • Ortak Değer • Gelecek",
            F_PILL, fg=TEAL,
            bg=(10, 26, 40, 175),
            border=(76, 195, 217, 165),
            pad_x=28, pad_y=13,
            center=True, opacity=e4,
        )


def overlay_scene2(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Tanıtım: Bilecik Şeyh Edebali Üniversitesi & YBS stats."""
    e1 = ease_out_cubic(t / 0.5)
    draw_pill(
        draw, 62, 258 + int((1 - e1) * 20),
        "GÜLÜMBE KAMPÜSÜ  •  İİBF",
        F_PILL_SM, fg=GOLD_LIGHT,
        bg=(11, 26, 42, 190),
        border=(201, 164, 92, 190),
        pad_x=22, pad_y=10,
        opacity=e1,
    )
    draw_text_shadow(
        draw, (62, 314 + int((1 - e1) * 26)),
        "Bilecik Şeyh Edebali\nÜniversitesi",
        F_TITLE, alpha_scale((*IVORY, 255), e1),
        anchor="la", align="left", spacing=22,
    )

    stats = [
        ("2007", "Kuruluş Yılı", GOLD),
        ("11", "Fakülte", TEAL),
        ("20.000+", "Öğrenci", GOLD),
    ]
    # Placed in the airy upper glass atrium so students below stay 100% unobstructed
    card_y = 548
    card_w = 298
    gap = 30
    start_x = (W - (3 * card_w + 2 * gap)) // 2
    for idx, (num, lbl, col) in enumerate(stats):
        st = ease_out_cubic((t - (0.35 + idx * 0.16)) / 0.5)
        if st <= 0.01:
            continue
        x0 = start_x + idx * (card_w + gap)
        y0 = card_y + int((1 - st) * 38)
        draw_glass_rect(
            draw, [x0, y0, x0 + card_w, y0 + 178],
            radius=28,
            fill=(10, 26, 42, 206),
            outline=(*col, 185),
            width=2,
            opacity=st,
        )
        draw.rounded_rectangle([x0 + 36, y0 + 20, x0 + 104, y0 + 27], radius=4, fill=alpha_scale((*col, 255), st))
        draw.text((x0 + card_w // 2, y0 + 84), num, font=F_STAT_BIG, fill=alpha_scale((*IVORY, 255), st), anchor="mm")
        draw.text((x0 + card_w // 2, y0 + 138), lbl, font=F_STAT_LBL, fill=alpha_scale((*SILVER, 255), st), anchor="mm")

    ep = ease_out_cubic((t - 0.95) / 0.5)
    if ep > 0.01:
        draw_pill(
            draw, W // 2, 760 + int((1 - ep) * 18),
            "Yönetim Bilişim Sistemleri (YBS)",
            F_BADGE, fg=GOLD_LIGHT,
            bg=(11, 26, 42, 214),
            border=(201, 164, 92, 215),
            pad_x=34, pad_y=14,
            dot_color=TEAL,
            center=True, opacity=ep,
        )


def overlay_scene3(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Dış Paydaşlar: 2x3 staggered stakeholder badges."""
    e1 = ease_out_cubic(t / 0.5)
    draw_pill(
        draw, W // 2, 240 + int((1 - e1) * 18),
        "EKOSİSTEMİN GÜÇLÜ ORTAKLARI",
        F_PILL_SM, fg=TEAL,
        bg=(11, 26, 42, 195),
        border=(76, 195, 217, 190),
        pad_x=24, pad_y=10,
        center=True, opacity=e1,
    )
    draw_text_shadow(
        draw, (W // 2, 314 + int((1 - e1) * 28)),
        "En Güçlü\nDış Paydaşlarımız",
        F_TITLE, alpha_scale((*IVORY, 255), e1),
        anchor="ma", align="center", spacing=8,
    )

    items = [
        ("Bilecik Valiliği", GOLD),
        ("Bilecik Belediyesi", TEAL),
        ("Bilecik TSO", TEAL),
        ("BEBKA", GOLD),
        ("Sanayi & OSB", GOLD),
        ("Mezunlar & TÜBİTAK", TEAL),
    ]
    # Framed cleanly over the foreground walnut table so all faces remain 100% visible
    bw, bh = 446, 98
    gx, gy = 34, 22
    sx = (W - (2 * bw + gx)) // 2
    sy = 1138
    for idx, (label, col) in enumerate(items):
        delay = 0.25 + idx * 0.14
        st = ease_out_cubic((t - delay) / 0.45)
        if st <= 0.01:
            continue
        r_i = idx // 2
        c_i = idx % 2
        x0 = sx + c_i * (bw + gx)
        y0 = sy + r_i * (bh + gy) + int((1 - st) * 32)
        draw_glass_rect(
            draw, [x0, y0, x0 + bw, y0 + bh],
            radius=24,
            fill=(10, 26, 42, 206),
            outline=(*col, 175),
            width=2,
            opacity=st,
        )
        # Left vertical accent pill
        draw.rounded_rectangle([x0 + 22, y0 + 22, x0 + 30, y0 + bh - 22], radius=4, fill=alpha_scale((*col, 255), st))
        draw.text((x0 + 50, y0 + bh // 2 - 2), label, font=F_BADGE, fill=alpha_scale((*IVORY, 255), st), anchor="lm")


def overlay_scene4(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Somut İş Birlikleri: 3 sequential sliding feature cards."""
    e1 = ease_out_cubic(t / 0.5)
    draw_pill(
        draw, 62, 240 + int((1 - e1) * 18),
        "ÜNİVERSİTE  •  SANAYİ  •  KAMU",
        F_PILL_SM, fg=GOLD_LIGHT,
        bg=(11, 26, 42, 195),
        border=(201, 164, 92, 190),
        pad_x=22, pad_y=10,
        opacity=e1,
    )
    draw_text_shadow(
        draw, (62, 294 + int((1 - e1) * 28)),
        "Bilgi Sınıfta Kalmıyor,\nDeğere Dönüşüyor",
        F_TITLE_SM, alpha_scale((*IVORY, 255), e1),
        anchor="la", align="left", spacing=18,
    )

    cards = [
        ("01", "BEBKA & TTO Girişimcilik", "İş fikirleri teknoloji ve katma değere dönüşüyor", GOLD),
        ("02", "Siber Vatan Programı", "Siber güvenlikte nitelikli insan kaynağı yetişiyor", TEAL),
        ("03", "Sanayi Odaklı Ar-Ge & Staj", "OSB ve sektörle ortak tez, proje ve kariyer ağı", GOLD),
    ]
    # Placed in the clean dark upper space so the students & glowing monitors stay unobstructed
    cw, ch = 928, 116
    cx0 = 70
    sy = 478
    gap = 20
    for idx, (num, title, sub, col) in enumerate(cards):
        st = ease_out_cubic((t - (0.35 + idx * 0.28)) / 0.52)
        if st <= 0.01:
            continue
        x0 = cx0 - int((1 - st) * 90)
        y0 = sy + idx * (ch + gap)
        draw_glass_rect(
            draw, [x0, y0, x0 + cw, y0 + ch],
            radius=24,
            fill=(10, 26, 42, 212),
            outline=(*col, 185),
            width=2,
            opacity=st,
        )
        draw.rounded_rectangle([x0 + 22, y0 + 24, x0 + 92, y0 + 92], radius=16, fill=alpha_scale((16, 38, 58, 240), st), outline=alpha_scale((*col, 215), st), width=2)
        draw.text((x0 + 57, y0 + 58), num, font=F_CARD_T, fill=alpha_scale((*col, 255), st), anchor="mm")
        draw.text((x0 + 118, y0 + 42), title, font=F_CARD_T, fill=alpha_scale((*IVORY, 255), st), anchor="lm")
        draw.text((x0 + 118, y0 + 82), sub, font=F_CARD_S, fill=alpha_scale((*SILVER, 255), st), anchor="lm")


def overlay_scene5(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Dijital Çağda CRM & YBS Köprüsü: connected flow nodes."""
    e1 = ease_out_cubic(t / 0.5)
    draw_pill(
        draw, W // 2, 240 + int((1 - e1) * 18),
        "CRM & YBS PERSPEKTİFİ",
        F_PILL_SM, fg=TEAL,
        bg=(11, 26, 42, 195),
        border=(76, 195, 217, 190),
        pad_x=24, pad_y=10,
        center=True, opacity=e1,
    )
    draw_text_shadow(
        draw, (W // 2, 316 + int((1 - e1) * 28)),
        "Dijital Çağda\nOrtak Değer Köprüsü",
        F_TITLE, alpha_scale((*IVORY, 255), e1),
        anchor="ma", align="center", spacing=10,
    )

    nodes = [
        ("Veri", TEAL),
        ("İletişim", GOLD),
        ("Güven", TEAL),
        ("Değer", GOLD),
    ]
    # Placed inside the clean midnight sky above the glowing valley bridge
    cy = 602
    xs = [165, 415, 665, 915]
    nw, nh = 194, 92

    # Connecting glowing line animating left -> right
    lp = ease_out_cubic((t - 0.35) / 1.1)
    lx1 = int(lerp(xs[0], xs[-1], lp))
    if lx1 > xs[0]:
        draw.line([(xs[0], cy), (lx1, cy)], fill=(*GOLD, 210), width=5)

    for idx, (lbl, col) in enumerate(nodes):
        st = ease_out_cubic((t - (0.30 + idx * 0.24)) / 0.45)
        if st <= 0.01:
            continue
        nx = xs[idx]
        ny = cy + int((1 - st) * 26)
        draw_glass_rect(
            draw, [nx - nw // 2, ny - nh // 2, nx + nw // 2, ny + nh // 2],
            radius=24,
            fill=(10, 26, 42, 224),
            outline=(*col, 220),
            width=3,
            opacity=st,
        )
        draw.text((nx, ny - 1), lbl, font=F_NODE, fill=alpha_scale((*IVORY, 255), st), anchor="mm")

    ep = ease_out_cubic((t - 1.15) / 0.55)
    if ep > 0.01:
        draw_pill(
            draw, W // 2, 696 + int((1 - ep) * 18),
            "YBS = İş Dünyası + Teknoloji Köprüsü",
            F_BADGE, fg=GOLD_LIGHT,
            bg=(11, 26, 42, 218),
            border=(201, 164, 92, 220),
            pad_x=34, pad_y=14,
            center=True, opacity=ep,
        )


def overlay_scene6(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """Farkındalık & Resmi Slogan: Cinema poster quote."""
    e1 = ease_out_cubic(t / 0.65)
    e2 = ease_out_cubic((t - 0.45) / 0.6)
    cx = W // 2
    cy = 585

    # Top & bottom thin gold bracket lines
    lw = int(280 * e1)
    if lw > 4:
        draw.rounded_rectangle([cx - lw // 2, cy - 170, cx + lw // 2, cy - 163], radius=3, fill=alpha_scale((*GOLD, 255), e1))
        draw.rounded_rectangle([cx - lw // 2, cy + 125, cx + lw // 2, cy + 132], radius=3, fill=alpha_scale((*GOLD, 255), e1))

    draw_text_shadow(
        draw, (cx, cy - 22 + int((1 - e1) * 22)),
        "“İlim ve fen için\nkayıt ve şart yoktur.”",
        F_QUOTE, alpha_scale((*IVORY, 255), e1),
        anchor="mm", align="center", spacing=16,
    )

    if e2 > 0.01:
        draw_pill(
            draw, cx, cy + 188 + int((1 - e2) * 18),
            "Aynı şehirde değil • Aynı hedefte buluşalım",
            F_BADGE, fg=GOLD_LIGHT,
            bg=(11, 26, 42, 200),
            border=(201, 164, 92, 200),
            pad_x=30, pad_y=14,
            center=True, opacity=e2,
        )


def overlay_scene7(draw: ImageDraw.ImageDraw, t: float, dur: float):
    """CTA Kapanış Kartı."""
    e1 = ease_out_cubic(t / 0.55)
    e2 = ease_out_cubic((t - 0.25) / 0.55)
    e3 = ease_out_cubic((t - 0.55) / 0.55)
    e4 = ease_out_cubic((t - 0.85) / 0.55)
    cx = W // 2

    # Emblem badge (sleek geometric crest)
    rad = 94
    ey = 540
    draw_glass_rect(
        draw, [cx - rad, ey - rad, cx + rad, ey + rad],
        radius=rad,
        fill=(18, 42, 62, 225),
        outline=(201, 164, 92, 235),
        width=4,
        opacity=e1,
    )
    draw.text((cx, ey - 10), "BŞEÜ", font=get_font(FONT_DISPLAY, 52), fill=alpha_scale((*GOLD_LIGHT, 255), e1), anchor="mm")
    draw.text((cx, ey + 36), "YBS", font=get_font(FONT_BOLD, 28), fill=alpha_scale((*TEAL, 255), e1), anchor="mm")

    # Main title
    draw_text_shadow(
        draw, (cx, 708 + int((1 - e2) * 26)),
        "Bilecik Şeyh Edebali\nÜniversitesi",
        F_CTA_BIG, alpha_scale((*IVORY, 255), e2),
        anchor="ma", align="center", spacing=26,
    )
    draw.text(
        (cx, 954 + int((1 - e2) * 20)),
        "Yönetim Bilişim Sistemleri Bölümü",
        font=get_font(FONT_BOLD, 38),
        fill=alpha_scale((*GOLD_LIGHT, 255), e2),
        anchor="mm",
    )

    # Gold divider
    lw = int(260 * e2)
    if lw > 4:
        draw.rounded_rectangle([cx - lw // 2, 1012, cx + lw // 2, 1018], radius=3, fill=alpha_scale((*GOLD, 255), e2))

    # 3 CTA pills
    pills = ["Ortak Proje", "Staj Ağı", "İş Birliği"]
    pw_total = 250 * 3 + 22 * 2
    px0 = cx - pw_total // 2
    py = 1070 + int((1 - e3) * 22)
    for idx, ptxt in enumerate(pills):
        col = GOLD if idx % 2 == 0 else TEAL
        x0 = px0 + idx * (250 + 22)
        draw_glass_rect(draw, [x0, py, x0 + 250, py + 76], radius=38, fill=(14, 34, 52, 200), outline=(*col, 200), width=2, opacity=e3)
        draw.text((x0 + 125, py + 37), ptxt, font=F_BADGE, fill=alpha_scale((*IVORY, 255), e3), anchor="mm")

    # Official URL button
    if e4 > 0.01:
        ux0, ux1 = cx - 410, cx + 410
        uy0, uy1 = 1235 + int((1 - e4) * 22), 1335 + int((1 - e4) * 22)
        draw.rounded_rectangle([ux0, uy0, ux1, uy1], radius=50, fill=alpha_scale((*GOLD, 245), e4))
        draw.text((cx, (uy0 + uy1) // 2 - 1), "bilecik.edu.tr/yonetimbilisimsistemleri", font=F_URL, fill=alpha_scale((*NAVY, 255), e4), anchor="mm")

        draw.text(
            (cx, 1412),
            "Bilecik'in yarınlarını birlikte kodlayalım!",
            font=get_font(FONT_BOLD, 34),
            fill=alpha_scale((*TEAL, 255), e4),
            anchor="mm",
        )

    # Academic assignment footer
    draw.text(
        (cx, 1730),
        "Dijital Çağda Müşteri İlişkileri  •  Dış Paydaşlar",
        font=F_PILL_SM,
        fill=alpha_scale((*SILVER, 205), e2),
        anchor="mm",
    )
    draw.text(
        (cx, 1772),
        "İktisadi ve İdari Bilimler Fakültesi  •  Gülümbe Kampüsü",
        font=get_font(FONT_REG, 22),
        fill=alpha_scale((*SILVER, 165), e2),
        anchor="mm",
    )


OVERLAY_FUNCS = {
    "scene1": overlay_scene1,
    "scene2": overlay_scene2,
    "scene3": overlay_scene3,
    "scene4": overlay_scene4,
    "scene5": overlay_scene5,
    "scene6": overlay_scene6,
    "scene7": overlay_scene7,
}

# Alternating Ken Burns motion profiles per scene
KB_PROFILES = {
    "scene1": (1.02, 1.13, 0.50, 0.50, 0.50, 0.35),
    "scene2": (1.12, 1.02, 0.55, 0.35, 0.45, 0.55),
    "scene3": (1.03, 1.13, 0.38, 0.50, 0.62, 0.45),
    "scene4": (1.12, 1.03, 0.50, 0.60, 0.50, 0.38),
    "scene5": (1.02, 1.14, 0.30, 0.50, 0.70, 0.48),
    "scene6": (1.03, 1.12, 0.50, 0.58, 0.50, 0.35),
    "scene7": (1.00, 1.06, 0.50, 0.50, 0.50, 0.45),
}


def build_audio_track(scenes_meta, durations, total_dur):
    """Build single synchronized WAV mix with voiceover + ducked ambient music."""
    # 1. Build VO track with exact silence paddings matching scene timings
    inputs = []
    filter_parts = []
    for i, sc in enumerate(scenes_meta):
        inputs.extend(["-i", sc["audio_file"]])
        delay_ms = int(round(sc["vo_start"] * 1000))
        filter_parts.append(f"[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[v{i}]")

    mix_labels = "".join(f"[v{i}]" for i in range(len(scenes_meta)))
    filter_parts.append(f"{mix_labels}amix=inputs={len(scenes_meta)}:normalize=0:dropout_transition=0,apad=whole_dur={total_dur:.3f},atrim=0:{total_dur:.3f}[vo]")

    vo_wav = os.path.join(BUILD_DIR, "vo_master.wav")
    subprocess.run(
        ["ffmpeg", "-y", *inputs, "-filter_complex", ";".join(filter_parts), "-map", "[vo]", "-ar", "44100", "-ac", "2", vo_wav],
        check=True, capture_output=True,
    )

    # 2. Mix VO with sidechain-ducked background music + broadcast loudnorm
    music_wav = os.path.join(AUDIO_DIR, "bg_music.wav")
    final_wav = os.path.join(BUILD_DIR, "audio_master.wav")
    fade_out_st = max(0.5, total_dur - 2.2)
    fc = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=1.12,asplit=2[vo_main][vo_sc];"
        f"[1:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:{total_dur:.3f},"
        f"volume=0.34,afade=t=in:st=0:d=1.0,afade=t=out:st={fade_out_st:.3f}:d=2.2[mus];"
        f"[mus][vo_sc]sidechaincompress=threshold=0.04:ratio=4.5:attack=180:release=650[mus_duck];"
        f"[vo_main][mus_duck]amix=inputs=2:normalize=0:duration=first,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", vo_wav, "-i", music_wav, "-filter_complex", fc, "-map", "[out]", "-ar", "44100", "-ac", "2", final_wav],
        check=True, capture_output=True,
    )
    return final_wav


def pre_apply_scrim(bg: Image.Image) -> Image.Image:
    """Pre-blend the top/bottom dark gradient scrim into the scene backdrop once."""
    # Resize scrim to match slightly oversized bg canvas
    sw, sh = bg.size
    scrim_big = SCRIM.resize((sw, sh), Image.Resampling.BILINEAR)
    return Image.alpha_composite(bg.convert("RGBA"), scrim_big).convert("RGB")


def build_subtitle_cache(subs):
    """Pre-render each subtitle chunk pill once as a cropped RGBA image + position."""
    cache = []
    dummy = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    for seg_s, seg_e, seg_txt in subs:
        lines = wrap_lines(dummy, seg_txt, F_SUB, 860)
        max_lw = max(text_size(dummy, ln, F_SUB)[0] for ln in lines)
        lh = 48
        total_h = lh * len(lines) + 28
        box_w = min(940, max(360, max_lw + 64))
        img = Image.new("RGBA", (box_w + 4, total_h + 4), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        draw_glass_rect(
            d, [2, 2, box_w + 2, total_h + 2],
            radius=26,
            fill=(9, 20, 34, 214),
            outline=(201, 164, 92, 138),
            width=2,
            opacity=1.0,
        )
        ty = 2 + 18 + lh // 2 - 4
        for ln in lines:
            d.text(((box_w + 4) // 2, ty), ln, font=F_SUB, fill=(*IVORY, 255), anchor="mm")
            ty += lh
        # Also prepare alpha channel array for instant fade
        alpha_base = img.getchannel("A")
        cache.append({
            "start": seg_s,
            "end": seg_e,
            "img": img,
            "alpha": alpha_base,
            "x": (W - (box_w + 4)) // 2,
            "y": 1605 - (total_h + 4),
        })
    return cache


def paste_subtitle_cached(frame: Image.Image, cache, local_t: float):
    for item in cache:
        if item["start"] - 0.02 <= local_t <= item["end"] + 0.02:
            fade_in = ease_out_cubic((local_t - item["start"]) / 0.14)
            fade_out = 1.0 - ease_out_cubic((local_t - (item["end"] - 0.10)) / 0.10) if local_t > item["end"] - 0.10 else 1.0
            op = min(fade_in, fade_out)
            if op <= 0.02:
                return
            y_pos = item["y"] + int((1.0 - fade_in) * 14)
            if op >= 0.99:
                frame.paste(item["img"], (item["x"], y_pos), item["img"])
            else:
                scaled_a = item["alpha"].point(lambda a: int(a * op))
                frame.paste(item["img"], (item["x"], y_pos), scaled_a)
            return


def render_scene_frame(sc, local_t: float, global_t: float, total_dur: float, show_header: bool = True) -> Image.Image:
    p = max(0.0, min(1.0, local_t / max(0.01, sc["scene_dur"])))
    kb = KB_PROFILES[sc["id"]]
    # Scrim is already pre-applied to sc["bg"] -> pure RGB fast crop+resize!
    frame = ken_burns(sc["bg"], p, *kb)

    # Cache static overlay layer once entrance animations finish (~2.2s)
    static_cutoff = sc["static_after"]
    if local_t >= static_cutoff:
        if sc["static_ov"] is None:
            ov_s = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ds = ImageDraw.Draw(ov_s)
            OVERLAY_FUNCS[sc["id"]](ds, static_cutoff + 0.5, sc["scene_dur"])
            if show_header and sc["id"] != "scene7":
                draw_brand_header(ds, 1.0)
            sc["static_ov"] = ov_s
        frame.paste(sc["static_ov"], (0, 0), sc["static_ov"])
    else:
        ov_a = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        da = ImageDraw.Draw(ov_a)
        OVERLAY_FUNCS[sc["id"]](da, local_t, sc["scene_dur"])
        if show_header and sc["id"] != "scene7":
            draw_brand_header(da, 1.0)
        frame.paste(ov_a, (0, 0), ov_a)

    # Subtle animated particles + top progress bar directly via lightweight RGBA draw
    d = ImageDraw.Draw(frame, "RGBA")
    draw_particles(d, global_t)
    draw_progress_bar(d, global_t / max(0.01, total_dur))

    # Instant pre-rendered subtitle pill (Scenes 1..6)
    if sc["id"] != "scene7":
        paste_subtitle_cached(frame, sc["sub_cache"], local_t)

    return frame


def main():
    meta_path = os.path.join(AUDIO_DIR, "vo_meta.json")
    with open(meta_path, "r", encoding="utf-8") as f:
        vo_meta = json.load(f)

    # Prepare scenes and compute exact timing from actual TTS audio durations
    scenes = []
    cursor = 0.0
    for idx, item in enumerate(vo_meta):
        sid = item["id"]
        ad = ffprobe_duration(item["audio_file"])
        pad_before = 0.28 if idx == 0 else 0.30
        pad_after = 1.65 if sid == "scene7" else 0.38
        scene_dur = pad_before + ad + pad_after

        if sid == "scene7":
            bg = build_cta_background()
            bg = bg.resize((int(W * 1.18), int(H * 1.18)), Image.Resampling.LANCZOS)
        else:
            bg = pre_apply_scrim(load_bg_image(f"{sid}.png"))

        vo_start = cursor + pad_before
        subs = build_subtitle_timeline(item["display"], ad, pad_before)

        scenes.append({
            "id": sid,
            "audio_file": item["audio_file"],
            "audio_dur": ad,
            "scene_start": cursor,
            "scene_dur": scene_dur,
            "vo_start": vo_start,
            "bg": bg,
            "subs": subs,
            "sub_cache": build_subtitle_cache(subs) if sid != "scene7" else [],
            "static_after": 2.2,
            "static_ov": None,
            "display": item["display"],
        })
        print(f"{sid}: start={cursor:.2f}s  audio={ad:.2f}s  dur={scene_dur:.2f}s  subs={len(subs)}")
        # Overlap consecutive scenes by XFADE so crossfade stays tight & synced
        if idx < len(vo_meta) - 1:
            cursor += scene_dur - XFADE * 0.5
        else:
            cursor += scene_dur

    total_dur = cursor
    total_frames = int(round(total_dur * FPS))
    print(f"Total video duration: {total_dur:.2f}s ({total_frames} frames @ {FPS}fps)")

    # Build mastered audio
    print("Mixing mastered audio track (VO + ducked music + loudnorm)...")
    master_wav = build_audio_track(scenes, [s["scene_dur"] for s in scenes], total_dur)

    # Save timing summary for verification
    summary = {
        "total_duration": total_dur,
        "scenes": [
            {"id": s["id"], "start": s["scene_start"], "dur": s["scene_dur"], "vo_start": s["vo_start"], "audio_dur": s["audio_dur"]}
            for s in scenes
        ],
    }
    with open(os.path.join(BUILD_DIR, "timeline.json"), "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    # Pipe raw RGB24 frames straight to FFmpeg H.264 encoder
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "rgb24",
        "-s", f"{W}x{H}",
        "-r", str(FPS),
        "-i", "-",
        "-i", master_wav,
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-profile:v", "high",
        "-level", "4.1",
        "-movflags", "+faststart",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "44100",
        "-shortest",
        OUT_MP4,
    ]
    print(f"Encoding video to {OUT_MP4} ...")
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

    # Stream frames
    for fidx in range(total_frames):
        gt = fidx / FPS
        # Determine active scene(s)
        active = []
        for s in scenes:
            if s["scene_start"] - 0.001 <= gt < s["scene_start"] + s["scene_dur"] + 0.001:
                active.append(s)
        if not active:
            active = [scenes[-1]]

        if len(active) == 1:
            s = active[0]
            img = render_scene_frame(s, gt - s["scene_start"], gt, total_dur)
        else:
            s_prev, s_next = active[0], active[1]
            # Cross-dissolve over overlap window
            overlap_start = s_next["scene_start"]
            overlap_len = (s_prev["scene_start"] + s_prev["scene_dur"]) - overlap_start
            alpha = ease_in_out_sine((gt - overlap_start) / max(0.01, overlap_len))
            f1 = render_scene_frame(s_prev, gt - s_prev["scene_start"], gt, total_dur)
            f2 = render_scene_frame(s_next, gt - s_next["scene_start"], gt, total_dur)
            img = Image.blend(f1, f2, alpha)

        proc.stdin.write(img.tobytes())
        if (fidx + 1) % 150 == 0 or fidx == total_frames - 1:
            print(f"  rendered {fidx + 1}/{total_frames} frames ({gt:.1f}s)")

    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        sys.exit(f"FFmpeg failed with exit code {rc}")
    size_mb = os.path.getsize(OUT_MP4) / (1024 * 1024)
    print(f"SUCCESS: {OUT_MP4} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
