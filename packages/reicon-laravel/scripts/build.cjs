#!/usr/bin/env node
/**
 * build.cjs - Generates Laravel Blade SVG assets from data/icon-data.json
 *
 * Usage: node packages/reicon-laravel/scripts/build.cjs (or: npm run build:laravel)
 */

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const PKG_DIR = path.join(__dirname, '..');
const SVG_DIR = path.join(PKG_DIR, 'resources', 'svg');
const COMP_DIR = path.join(PKG_DIR, 'resources', 'views', 'components');

function normalizeSvg(code) {
  if (!code) return '';
  const openMatch = code.match(/^<svg([^>]*)>/i);
  const fillMatch = openMatch && openMatch[1].match(/\bfill="([^"]+)"/i);
  const outerFill = fillMatch ? fillMatch[1].trim() : null;
  let inner = code.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  if (outerFill && outerFill.toLowerCase() !== 'none') {
    inner = `<g fill="${outerFill}">${inner}</g>`;
  }
  inner = inner.replace(/fill="white"/g, 'fill="currentColor"');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">${inner.replace(/\s*\n\s*/g, ' ')}</svg>\n`;
}

console.log('Reading icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

fs.rmSync(SVG_DIR, { recursive: true, force: true });
fs.rmSync(COMP_DIR, { recursive: true, force: true });
fs.mkdirSync(SVG_DIR, { recursive: true });
fs.mkdirSync(COMP_DIR, { recursive: true });

let count = 0;
let filesWritten = 0;
const seen = new Set();

function collect(rawKey, item, isLogo = false) {
  let name = rawKey;
  if (isLogo && seen.has(name)) name = `${name}-logo`;
  if (seen.has(name)) return;
  seen.add(name);

  const weights = item.weights || {};
  const oSvg = normalizeSvg(weights.Outline?.code || '');
  const fSvg = normalizeSvg(weights.Filled?.code || '');
  if (!oSvg && !fSvg) return;

  count += 1;
  if (oSvg) {
    fs.writeFileSync(path.join(SVG_DIR, `${name}.svg`), oSvg);
    fs.writeFileSync(
      path.join(COMP_DIR, `${name}.blade.php`),
      `@props(['size' => 24, 'color' => null])\n<x-reicon name="${name}" weight="Outline" :size="$size" :color="$color" {{ $attributes }} />\n`,
    );
    filesWritten += 2;
  }
  if (fSvg) {
    fs.writeFileSync(path.join(SVG_DIR, `${name}-filled.svg`), fSvg);
    fs.writeFileSync(
      path.join(COMP_DIR, `${name}-filled.blade.php`),
      `@props(['size' => 24, 'color' => null])\n<x-reicon name="${name}" weight="Filled" :size="$size" :color="$color" {{ $attributes }} />\n`,
    );
    filesWritten += 2;
  }
}

const iconCats = data.icons?.categories || data.categories || {};
for (const catData of Object.values(iconCats)) {
  const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
  if (!iconsObj || typeof iconsObj !== 'object') continue;
  for (const [k, item] of Object.entries(iconsObj)) {
    collect(k, item, false);
  }
}
const logosObj = data.logos?.logos || {};
for (const [k, logo] of Object.entries(logosObj)) {
  collect(logo?.slug || k, logo, true);
}

const readme = `<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Laravel" width="200" />

### Official Reicon Blade components for Laravel - ${count}+ Outline & Filled icons

</div>

## Installation

\`\`\`bash
composer require reicon/reicon-laravel
\`\`\`

Auto-discovery registers \`ReiconServiceProvider\` automatically.

## Usage

\`\`\`blade
{{-- Dynamic component --}}
<x-reicon name="home" size="24" />
<x-reicon name="heart" weight="Filled" color="#9B8AFB" class="inline-block" />

{{-- Anonymous shorthand components --}}
<x-reicon::home size="20" class="text-zinc-500" />
<x-reicon::heart-filled size="20" class="text-pink-500" />
\`\`\`

## Publish Raw SVGs (Optional)

\`\`\`bash
php artisan vendor:publish --tag=reicon-svg
\`\`\`

## License

MIT License - free for personal and commercial use.
`;
fs.writeFileSync(path.join(PKG_DIR, 'README.md'), readme);

console.log(`Done! Generated ${count} icons (${filesWritten} SVG + Blade files) in ${PKG_DIR}`);
