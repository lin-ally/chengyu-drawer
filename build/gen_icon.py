# -*- coding: utf-8 -*-
"""生成中国风朱红印章应用图标（icon.ico / icon.png）"""
from PIL import Image, ImageDraw, ImageFont
import os

SIZE = 512
HERE = os.path.dirname(os.path.abspath(__file__))
font_path = 'C:/Windows/Fonts/STKAITI.TTF'
if not os.path.exists(font_path):
    font_path = 'C:/Windows/Fonts/simkai.ttf'

img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# 朱红印泥底 + 金色描边
d.rounded_rectangle([18, 18, 494, 494], radius=92, fill=(185, 58, 43, 255), outline=(242, 215, 160, 255), width=12)
d.rounded_rectangle([46, 46, 466, 466], radius=72, outline=(242, 215, 160, 220), width=4)

# 装饰角点
for cx, cy in [(70, 70), (442, 70), (70, 442), (442, 442)]:
    d.ellipse([cx - 7, cy - 7, cx + 7, cy + 7], fill=(242, 215, 160, 230))

font = ImageFont.truetype(font_path, 172)
text = '成语'
bbox = d.textbbox((0, 0), text, font=font)
tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
x = (SIZE - tw) / 2 - bbox[0]
y = (SIZE - th) / 2 - bbox[1] - 12
d.text((x + 3, y + 3), text, font=font, fill=(90, 20, 15, 160))
d.text((x, y), text, font=font, fill=(255, 244, 220, 255))

img.save(os.path.join(HERE, 'icon.png'))
img.save(os.path.join(HERE, 'icon.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print('icon.ico / icon.png generated at', HERE)
