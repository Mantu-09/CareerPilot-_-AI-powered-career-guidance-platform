#!/usr/bin/env node
/**
 * CareerPilot PWA Icon Generator
 * Generates all required PWA icon sizes from a single source image.
 * Source: public/cp-brand.png (uses fallback SVG if not found)
 * Output: public/icons/icon-{size}.png
 *
 * Usage: npm run gen-icons
 */

import sharp from 'sharp';
import { existsSync, mkdirSync, writeFileSync, copyFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const PUBLIC = join(ROOT, 'public');
const OUTPUT_DIR = join(PUBLIC, 'icons');

const SIZES = [48, 72, 96, 128, 144, 152, 192, 384, 512];
const BRAND_COLOR = '#4F46E5'; // CareerPilot indigo

// Ensure output directory exists
if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  console.log(`📁 Created ${OUTPUT_DIR}`);
}

// CareerPilot logo SVG — used if no cp-brand.png found
function generateSVG(size) {
  const padding = Math.round(size * 0.15);
  const inner = size - padding * 2;
  const fontSize = Math.round(inner * 0.38);
  const r = Math.round(size * 0.22); // border radius

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#6366F1"/>
      <stop offset="50%" style="stop-color:#4F46E5"/>
      <stop offset="100%" style="stop-color:#7C3AED"/>
    </linearGradient>
    <linearGradient id="shine" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:rgba(255,255,255,0.15)"/>
      <stop offset="100%" style="stop-color:rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="${size}" height="${size}" rx="${r}" fill="url(#bg)"/>

  <!-- Shine overlay -->
  <rect width="${size}" height="${size / 2}" rx="${r}" fill="url(#shine)"/>

  <!-- Compass/navigation arc (Career Guidance symbol) -->
  <circle cx="${size / 2}" cy="${size * 0.42}" r="${inner * 0.32}" 
    fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="${Math.max(2, size * 0.025)}"/>

  <!-- CP Text -->
  <text x="${size / 2}" y="${size * 0.58}" 
    font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
    font-size="${fontSize}" 
    font-weight="800" 
    fill="white" 
    text-anchor="middle" 
    dominant-baseline="middle"
    letter-spacing="${Math.max(1, size * 0.01)}">CP</text>

  <!-- Pilot wing accent lines -->
  <line x1="${padding}" y1="${size * 0.72}" x2="${size * 0.42}" y2="${size * 0.72}"
    stroke="rgba(255,255,255,0.4)" stroke-width="${Math.max(1.5, size * 0.018)}" 
    stroke-linecap="round"/>
  <line x1="${size * 0.58}" y1="${size * 0.72}" x2="${size - padding}" y2="${size * 0.72}"
    stroke="rgba(255,255,255,0.4)" stroke-width="${Math.max(1.5, size * 0.018)}" 
    stroke-linecap="round"/>
</svg>`;
}

async function generateIcons() {
  const sourcePng = join(PUBLIC, 'cp-brand.png');
  const hasSourcePng = existsSync(sourcePng);

  console.log(`\n🎨 CareerPilot PWA Icon Generator`);
  console.log(`   Source: ${hasSourcePng ? 'cp-brand.png (existing logo)' : 'SVG template (fallback)'}`);
  console.log(`   Output: public/icons/\n`);

  for (const size of SIZES) {
    const outputPath = join(OUTPUT_DIR, `icon-${size}.png`);

    try {
      if (hasSourcePng) {
        // Use existing logo — resize with padding for maskable safe zone
        const padding = Math.round(size * 0.1);
        const innerSize = size - padding * 2;

        await sharp(sourcePng)
          .resize(innerSize, innerSize, {
            fit: 'contain',
            background: { r: 79, g: 70, b: 229, alpha: 1 }, // #4F46E5
          })
          .extend({
            top: padding,
            bottom: padding,
            left: padding,
            right: padding,
            background: { r: 79, g: 70, b: 229, alpha: 1 },
          })
          .png()
          .toFile(outputPath);
      } else {
        // Generate from SVG template
        const svg = generateSVG(size);
        await sharp(Buffer.from(svg))
          .resize(size, size)
          .png()
          .toFile(outputPath);
      }

      console.log(`   ✅ icon-${size}.png`);
    } catch (err) {
      console.error(`   ❌ icon-${size}.png — ${err.message}`);
    }
  }

  // Also generate apple-touch-icon.png (180x180, standard Apple requirement)
  const applePath = join(PUBLIC, 'apple-touch-icon.png');
  try {
    if (hasSourcePng) {
      const padding = Math.round(180 * 0.1);
      const innerSize = 180 - padding * 2;
      await sharp(sourcePng)
        .resize(innerSize, innerSize, {
          fit: 'contain',
          background: { r: 79, g: 70, b: 229, alpha: 1 },
        })
        .extend({
          top: padding, bottom: padding, left: padding, right: padding,
          background: { r: 79, g: 70, b: 229, alpha: 1 },
        })
        .png()
        .toFile(applePath);
    } else {
      const svg = generateSVG(180);
      await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(applePath);
    }
    console.log(`   ✅ apple-touch-icon.png (180x180)`);
  } catch (err) {
    console.error(`   ❌ apple-touch-icon.png — ${err.message}`);
  }

  // Also copy 48x48 icon to public/favicon-48.png for Googlebot 48px multiple requirement
  const icon48Path = join(OUTPUT_DIR, 'icon-48.png');
  const fav48Path = join(PUBLIC, 'favicon-48.png');
  if (existsSync(icon48Path)) {
    copyFileSync(icon48Path, fav48Path);
    console.log(`   ✅ favicon-48.png (48x48 Googlebot search result icon)`);
  }

  console.log(`\n🎉 Done! Icons saved to public/icons/\n`);
}

generateIcons().catch(console.error);
