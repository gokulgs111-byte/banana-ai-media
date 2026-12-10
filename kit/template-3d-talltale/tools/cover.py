"""Cover image for a 3D Short: python3 tools/cover.py <clean-frame.jpg> "LINE ONE" "LINE TWO" <out.jpg>
Draws two big lines (white, then gold) in the lower third of a caption-free 1080x1920 frame.
Get the clean frame with:  QS='&res=0.6&aa=0&shadow=1024&nocap=1' SOFTWARE_GL=1 node tools/capture.mjs frames review/cov "<t>"
"""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, l1, l2, out = sys.argv[1:5]
im = Image.open(src).convert('RGB'); W, H = im.size
band = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(band).rectangle([0, 1240, W, 1700], fill=(0, 0, 0, 120))
im = Image.alpha_composite(im.convert('RGBA'), band.filter(ImageFilter.GaussianBlur(30))).convert('RGB')
d = ImageDraw.Draw(im); y = 1280
for txt, col in ((l1, (255, 255, 255)), (l2, (255, 200, 40))):
    size = 150
    while size > 40:
        f = ImageFont.truetype('fonts/NotoSansMalayalam-Bold.ttf' if any('\u0d00' <= c <= '\u0d7f' for c in txt) else 'fonts/Inter-Black.otf', size)
        if d.textlength(txt, font=f) <= W - 100: break
        size -= 4
    d.text(((W - d.textlength(txt, font=f)) / 2, y), txt, font=f, fill=col, stroke_width=12, stroke_fill=(15, 10, 30))
    y += int(size * 1.25)
im.save(out, quality=92)
