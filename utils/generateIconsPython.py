"""
Icon Generator Script using PIL (Python)

This script generates PNG icons for the Chrome extension.

Prerequisites:
pip install pillow

Usage:
python generateIconsPython.py
"""

import os
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("❌ Pillow module not found!")
    print("Please install it first: pip install pillow")
    print("\nAlternatively, use the browser-based generator:")
    print("Open utils/iconGenerator.html in your browser")
    exit(1)

# Ensure assets directory exists
script_dir = Path(__file__).parent
assets_dir = script_dir.parent / 'assets'
assets_dir.mkdir(exist_ok=True)

def create_rounded_rectangle(draw, xy, radius, fill):
    """Draw a rounded rectangle"""
    x1, y1, x2, y2 = xy

    # Draw rounded corners
    draw.rectangle([x1 + radius, y1, x2 - radius, y2], fill=fill)
    draw.rectangle([x1, y1 + radius, x2, y2 - radius], fill=fill)

    # Corners
    draw.pieslice([x1, y1, x1 + radius * 2, y1 + radius * 2], 180, 270, fill=fill)
    draw.pieslice([x2 - radius * 2, y1, x2, y1 + radius * 2], 270, 360, fill=fill)
    draw.pieslice([x1, y2 - radius * 2, x1 + radius * 2, y2], 90, 180, fill=fill)
    draw.pieslice([x2 - radius * 2, y2 - radius * 2, x2, y2], 0, 90, fill=fill)

def draw_icon(size):
    """Draw icon on image"""
    # Create image with transparency
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Draw rounded rectangle background (gradient simulation with solid color)
    radius = int(size * 0.2)
    # Using middle gradient color
    bg_color = (107, 116, 205, 255)  # Between #667eea and #764ba2
    create_rounded_rectangle(draw, [0, 0, size, size], radius, bg_color)

    # Load font (try to use a good font, fallback to default)
    try:
        font_size_large = int(size * 0.35)
        font_size_small = int(size * 0.32)
        font = ImageFont.truetype("arial.ttf", font_size_large)
        font_small = ImageFont.truetype("arial.ttf", font_size_small)
    except:
        # Fallback to default font
        font = ImageFont.load_default()
        font_small = font

    # Draw text
    text_color = (255, 255, 255, 255)

    # Draw "A"
    a_x = int(size * 0.28)
    a_y = int(size * 0.5)
    draw.text((a_x, a_y), 'A', fill=text_color, font=font, anchor='mm')

    # Draw arrow
    arrow_y = int(size * 0.5)
    arrow_start_x = int(size * 0.44)
    arrow_end_x = int(size * 0.56)
    line_width = max(1, int(size * 0.04))

    draw.line([(arrow_start_x, arrow_y), (arrow_end_x, arrow_y)],
              fill=text_color, width=line_width)

    # Arrow head
    arrow_size = int(size * 0.04)
    draw.line([(arrow_end_x - arrow_size, arrow_y - arrow_size),
               (arrow_end_x, arrow_y)], fill=text_color, width=line_width)
    draw.line([(arrow_end_x - arrow_size, arrow_y + arrow_size),
               (arrow_end_x, arrow_y)], fill=text_color, width=line_width)

    # Draw Chinese character "文"
    wen_x = int(size * 0.73)
    wen_y = int(size * 0.5)
    draw.text((wen_x, wen_y), '文', fill=text_color, font=font_small, anchor='mm')

    return img

# Generate icons
sizes = [16, 48, 128]

print("Generating extension icons...\n")

for size in sizes:
    img = draw_icon(size)
    filename = f'icon{size}.png'
    filepath = assets_dir / filename

    img.save(filepath, 'PNG')
    print(f"[OK] Generated {filename} ({size}x{size})")

print(f"\nAll icons generated successfully!")
print(f"Location: {assets_dir}")
