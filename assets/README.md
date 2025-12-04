# Assets Folder

This folder should contain the extension icons in PNG format.

## Required Files

- `icon16.png` - 16x16 pixels
- `icon48.png` - 48x48 pixels
- `icon128.png` - 128x128 pixels

## How to Generate Icons

### Option 1: Using the Icon Generator (Recommended)

1. Open `../utils/iconGenerator.html` in your browser
2. Right-click on each canvas and "Save Image As..."
3. Save to this folder with the correct names

### Option 2: Convert from SVG

Use an online SVG to PNG converter or tools like:

```bash
# Using ImageMagick (if installed)
magick convert -background none icon.svg -resize 16x16 icon16.png
magick convert -background none icon.svg -resize 48x48 icon48.png
magick convert -background none icon.svg -resize 128x128 icon128.png
```

### Option 3: Use Your Own Icons

Simply place your own PNG icons here with the correct dimensions and names.

## Temporary Solution

If you don't have the PNG files yet, the extension will still load but may show a broken image icon in the browser toolbar. The extension will function normally.
