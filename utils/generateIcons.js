/**
 * Icon Generator Script using Canvas (Node.js)
 *
 * This script generates PNG icons for the Chrome extension.
 *
 * Prerequisites:
 * npm install canvas
 *
 * Usage:
 * node generateIcons.js
 */

const fs = require('fs');
const path = require('path');

// Check if canvas module is available
let Canvas;
try {
  Canvas = require('canvas');
} catch (error) {
  console.error('❌ Canvas module not found!');
  console.error('Please install it first: npm install canvas');
  console.error('\nAlternatively, use the browser-based generator:');
  console.error('Open utils/iconGenerator.html in your browser');
  process.exit(1);
}

const { createCanvas } = Canvas;

// Ensure assets directory exists
const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Draw icon on canvas
function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Create gradient background
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(1, '#764ba2');

  // Draw rounded rectangle
  const radius = size * 0.2;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(size - radius, 0);
  ctx.quadraticCurveTo(size, 0, size, radius);
  ctx.lineTo(size, size - radius);
  ctx.quadraticCurveTo(size, size, size - radius, size);
  ctx.lineTo(radius, size);
  ctx.quadraticCurveTo(0, size, 0, size - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.closePath();
  ctx.fill();

  // Configure text
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'white';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Draw "A" for source language
  ctx.font = `bold ${size * 0.35}px Arial`;
  ctx.fillText('A', size * 0.28, size * 0.5);

  // Draw arrow
  ctx.lineWidth = size * 0.04;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(size * 0.44, size * 0.5);
  ctx.lineTo(size * 0.56, size * 0.5);
  ctx.stroke();

  // Arrow head
  ctx.beginPath();
  ctx.moveTo(size * 0.52, size * 0.46);
  ctx.lineTo(size * 0.56, size * 0.5);
  ctx.lineTo(size * 0.52, size * 0.54);
  ctx.stroke();

  // Draw Chinese "文" for target language
  ctx.font = `bold ${size * 0.32}px Arial`;
  ctx.fillText('文', size * 0.73, size * 0.5);

  return canvas;
}

// Generate icons
const sizes = [16, 48, 128];

console.log('🎨 Generating extension icons...\n');

sizes.forEach(size => {
  const canvas = drawIcon(size);
  const filename = `icon${size}.png`;
  const filepath = path.join(assetsDir, filename);

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(filepath, buffer);

  console.log(`✅ Generated ${filename} (${size}x${size})`);
});

console.log('\n✨ All icons generated successfully!');
console.log(`📁 Location: ${assetsDir}`);
