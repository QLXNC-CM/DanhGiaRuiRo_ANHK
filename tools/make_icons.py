"""Vẽ icon ứng dụng (khiên + dấu kiểm trên nền gradient xanh) ra web/icons/."""
import sys
from PIL import Image, ImageDraw
out = sys.argv[1]
def make(size, pad_ratio=0.0, rounded=True):
    S = 1024
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('RGBA', (S, S))
    px = bg.load()
    c1, c2 = (11, 59, 184), (14, 165, 164)
    for y in range(S):
        for x in range(S):
            t = (x + y) / (2 * S)
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)) + (255,)
    mask = Image.new('L', (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, S - 1, S - 1], radius=230 if rounded else 0, fill=255)
    img.paste(bg, (0, 0), mask)
    ov = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    k = 1 - pad_ratio
    cx, cy = S / 2, S / 2
    def P(x, y): return (cx + (x - 512) * k, cy + (y - 512) * k)
    right = [(512, 205), (770, 295), (770, 520)]
    for i in range(1, 41):  # Bezier bậc 2 từ (770,520) qua điểm điều khiển (770,730) tới đáy (512,845)
        t = i / 40
        right.append(((1 - t) ** 2 * 770 + 2 * (1 - t) * t * 770 + t * t * 512, (1 - t) ** 2 * 520 + 2 * (1 - t) * t * 730 + t * t * 845))
    left = [(1024 - x, y) for x, y in reversed(right[1:-1])]
    pts = [P(x, y) for x, y in right + left]
    d.line(pts + [pts[0]], fill=(255, 255, 255, 255), width=int(40 * k), joint='curve')
    d.line([P(392, 520), P(480, 610), P(650, 430)], fill=(255, 255, 255, 255), width=int(64 * k), joint='curve')
    for p in (P(392, 520), P(650, 430)):
        r = 32 * k; d.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=(255, 255, 255, 255))
    ov2 = Image.new('RGBA', (S, S), (0, 0, 0, 0)); ImageDraw.Draw(ov2).polygon(pts, fill=(255, 255, 255, 40))
    img = Image.alpha_composite(Image.alpha_composite(img, ov2), ov)
    return img.resize((size, size), Image.LANCZOS)
make(512).save(f'{out}/icon-512.png'); make(192).save(f'{out}/icon-192.png'); make(32).save(f'{out}/icon-32.png')
make(180, rounded=False).convert('RGB').save(f'{out}/apple-touch-icon.png')
make(512, pad_ratio=0.22, rounded=False).save(f'{out}/icon-maskable-512.png')
print('ok')
