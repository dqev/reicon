#!/usr/bin/env node
/**
 * build.cjs - Generates SVG sprite sheets and CSS helper for `reicon-sprite`
 *
 * Usage: node packages/reicon-sprite/scripts/build.cjs (or: npm run build:sprite)
 */

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const DIST = path.join(__dirname, '..', 'dist');

function stripSvgWrapper(code) {
  if (!code) return '';
  const openMatch = code.match(/^<svg([^>]*)>/i);
  const fillMatch = openMatch && openMatch[1].match(/\bfill="([^"]+)"/i);
  const outerFill = fillMatch ? fillMatch[1].trim() : null;
  let inner = code.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  if (outerFill && outerFill.toLowerCase() !== 'none') {
    inner = `<g fill="${outerFill}">${inner}</g>`;
  }
  return inner.replace(/fill="white"/g, 'fill="currentColor"');
}

function makeSprite(symbols) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="display:none" aria-hidden="true">',
    ...symbols,
    '</svg>',
    '',
  ].join('\n');
}

console.log('Reading icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

const outlineSymbols = [];
const filledSymbols = [];
const combinedSymbols = [];
const names = [];
const seen = new Set();

function collect(rawKey, item, isLogo = false) {
  let id = rawKey;
  if (isLogo && seen.has(id)) id = `${id}-logo`;
  if (seen.has(id)) return;
  seen.add(id);

  const weights = item.weights || {};
  const oInner = stripSvgWrapper(weights.Outline?.code || '');
  const fInner = stripSvgWrapper(weights.Filled?.code || '');
  if (!oInner && !fInner) return;

  names.push(id);
  if (oInner) {
    outlineSymbols.push(`  <symbol id="reicon-${id}" viewBox="0 0 24 24" fill="none">${oInner.replace(/\s*\n\s*/g, ' ')}</symbol>`);
    combinedSymbols.push(`  <symbol id="reicon-${id}" viewBox="0 0 24 24" fill="none">${oInner.replace(/\s*\n\s*/g, ' ')}</symbol>`);
  }
  if (fInner) {
    filledSymbols.push(`  <symbol id="reicon-${id}" viewBox="0 0 24 24" fill="none">${fInner.replace(/\s*\n\s*/g, ' ')}</symbol>`);
    combinedSymbols.push(`  <symbol id="reicon-${id}-filled" viewBox="0 0 24 24" fill="none">${fInner.replace(/\s*\n\s*/g, ' ')}</symbol>`);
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

names.sort();
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

fs.writeFileSync(path.join(DIST, 'outline.svg'), makeSprite(outlineSymbols));
fs.writeFileSync(path.join(DIST, 'filled.svg'), makeSprite(filledSymbols));
fs.writeFileSync(path.join(DIST, 'reicon.svg'), makeSprite(combinedSymbols));

const css = `.reicon {
  display: inline-block;
  width: 1.5rem;
  height: 1.5rem;
  vertical-align: middle;
  fill: none;
  color: currentColor;
  flex-shrink: 0;
}

.reicon-sm { width: 1rem; height: 1rem; }
.reicon-md { width: 1.25rem; height: 1.25rem; }
.reicon-lg { width: 1.5rem; height: 1.5rem; }
.reicon-xl { width: 2rem; height: 2rem; }
`;
fs.writeFileSync(path.join(DIST, 'reicon.css'), css);
fs.writeFileSync(path.join(DIST, 'icon-names.json'), JSON.stringify(names, null, 2) + '\n');

const union = names.map((n) => `  | '${n}'`).join('\n');
fs.writeFileSync(
  path.join(DIST, 'index.d.ts'),
  `// Auto-generated - do not edit\nexport type ReiconName =\n${union};\n`,
);

const srcPkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
const BIN_SRC = path.join(__dirname, '..', 'bin');
const BIN_DIST = path.join(DIST, 'bin');
fs.mkdirSync(BIN_DIST, { recursive: true });
fs.copyFileSync(path.join(BIN_SRC, 'reicon-sprite.mjs'), path.join(BIN_DIST, 'reicon-sprite.mjs'));
fs.chmodSync(path.join(BIN_DIST, 'reicon-sprite.mjs'), 0o755);

const pkg = {
  name: 'reicon-sprite',
  version: srcPkg.version,
  type: 'module',
  description: `SVG sprite sheets (Outline + Filled), CSS helper, and subset CLI for ${names.length}+ Reicon icons.`,
  bin: {
    'reicon-sprite': './bin/reicon-sprite.mjs',
  },
  types: './index.d.ts',
  files: ['bin/', 'reicon.svg', 'outline.svg', 'filled.svg', 'reicon.css', 'icon-names.json', 'index.d.ts', 'README.md'],
  keywords: ['icons', 'svg-sprite', 'sprite', 'cli', 'reicon', 'html', 'htmx', 'css', 'outline', 'filled'],
  author: { name: 'devchauhan', email: 'dev@devc.in', url: 'https://devc.in' },
  license: 'MIT',
  repository: { type: 'git', url: 'https://github.com/dqev/reicon.git' },
  bugs: { url: 'https://github.com/dqev/reicon/issues' },
  homepage: 'https://reicon.dev',
};
fs.writeFileSync(path.join(DIST, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');

const readme = `<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Sprite" width="200" />

### Official Reicon SVG Sprite Sheets - ${names.length}+ Outline & Filled icons

</div>

## Installation

\`\`\`bash
npm install reicon-sprite
\`\`\`

## Usage (HTML, HTMX, Rails, Django, Laravel)

\`\`\`html
<link rel="stylesheet" href="node_modules/reicon-sprite/reicon.css" />

<!-- Outline (default) -->
<svg class="reicon" aria-hidden="true">
  <use href="/reicon.svg#reicon-home"></use>
</svg>

<!-- Filled -->
<svg class="reicon reicon-lg" style="color: #9B8AFB" aria-hidden="true">
  <use href="/reicon.svg#reicon-heart-filled"></use>
</svg>
\`\`\`

Also ships standalone \`outline.svg\` and \`filled.svg\` sheets for smaller single-weight bundles.

## Tiny Subset CLI (Recommended for Production)

Generate a tiny sprite containing only the icons your project actually uses (often 2-5 KB instead of the full sheet):

\`\`\`bash
# Pick specific icons
npx reicon-sprite home heart search3 --out public/icons.svg

# Include filled or both weights
npx reicon-sprite home heart --weight filled --out public/icons.svg
npx reicon-sprite home heart --weight both --out public/icons.svg

# Auto-scan your templates/source for #reicon-* references
npx reicon-sprite --scan src/ --out public/icons.svg

# List all available icon names
npx reicon-sprite --list
\`\`\`

## License

MIT License - free for commercial and personal use.
`;
fs.writeFileSync(path.join(DIST, 'README.md'), readme);
fs.writeFileSync(path.join(__dirname, '..', 'README.md'), readme);

console.log(`Done! Generated sprites for ${names.length} icons:`);
console.log(`  outline.svg:  ${(fs.statSync(path.join(DIST, 'outline.svg')).size / 1024).toFixed(1)} KB`);
console.log(`  filled.svg:   ${(fs.statSync(path.join(DIST, 'filled.svg')).size / 1024).toFixed(1)} KB`);
console.log(`  reicon.svg:   ${(fs.statSync(path.join(DIST, 'reicon.svg')).size / 1024).toFixed(1)} KB`);
