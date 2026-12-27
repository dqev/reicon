#!/usr/bin/env node
/**
 * build.cjs - Generates the `reicon-qwik` Qwik package from icon-data.json
 *
 * Usage: node packages/reicon-qwik/scripts/build.cjs (or: npm run build:qwik)
 */

const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const TAGS_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-tags.json');
const SRC = path.join(__dirname, '..', 'src');
const DIST = path.join(__dirname, '..', 'dist');

const W_KEY = { Filled: 'F', Outline: 'O' };

function toPascalCase(str) {
  return str
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

function stripSvgWrapper(code) {
  if (!code) return '';
  const openMatch = code.match(/^<svg([^>]*)>/i);
  const fillMatch = openMatch && openMatch[1].match(/\bfill="([^"]+)"/i);
  const outerFill = fillMatch ? fillMatch[1].trim() : null;
  let inner = code.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
  if (outerFill && outerFill.toLowerCase() !== 'none') {
    inner = `<g fill="${outerFill}">${inner}</g>`;
  }
  return inner;
}

function rewriteColors(svg) {
  return svg.replace(/fill="white"/g, 'fill="currentColor"');
}

function escapeForJS(s) {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

function buildPreviewDataUri(weights) {
  const inner = weights.O || weights.F || '';
  if (!inner) return '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">${inner}</svg>`
    .replace(/currentColor/g, '#e4e4e7');
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

console.log('Reading icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

let TAGS = {};
if (fs.existsSync(TAGS_PATH)) {
  TAGS = JSON.parse(fs.readFileSync(TAGS_PATH, 'utf-8'));
}

const icons = [];
const seenKebab = new Set();
const pascalLowerSet = new Set();

function collectEntry(catKey, rawKey, item, isLogo = false) {
  let kebab = rawKey;
  if (isLogo && seenKebab.has(kebab)) kebab = `${kebab}-logo`;
  if (seenKebab.has(kebab)) return;
  seenKebab.add(kebab);

  let pascal = toPascalCase(kebab);
  if (pascalLowerSet.has(pascal.toLowerCase())) pascal += toPascalCase(catKey);
  pascalLowerSet.add(pascal.toLowerCase());

  const weights = {};
  for (const [wName, wData] of Object.entries(item.weights || {})) {
    const short = W_KEY[wName];
    if (short && wData.code) {
      weights[short] = rewriteColors(stripSvgWrapper(wData.code));
    }
  }

  if (Object.keys(weights).length > 0) {
    icons.push({
      kebab,
      pascal,
      category: catKey,
      weights,
      tags: TAGS[kebab] || item.description || [],
    });
  }
}

const iconCats = data.icons?.categories || data.categories || {};
for (const [catKey, catData] of Object.entries(iconCats)) {
  const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
  if (!iconsObj || typeof iconsObj !== 'object') continue;
  for (const [iconKey, icon] of Object.entries(iconsObj)) {
    collectEntry(catKey, iconKey, icon, false);
  }
}

const logosObj = data.logos?.logos || {};
for (const [logoKey, logo] of Object.entries(logosObj)) {
  collectEntry('logos', logo?.slug || logoKey, logo, true);
}

icons.sort((a, b) => a.pascal.localeCompare(b.pascal));
console.log(`Found ${icons.length} icons`);

fs.rmSync(path.join(SRC, 'icons'), { recursive: true, force: true });
fs.mkdirSync(path.join(SRC, 'icons'), { recursive: true });

const barrelExports = [];
const dtsExports = [];

for (const icon of icons) {
  const wEntries = Object.entries(icon.weights)
    .map(([k, v]) => `  ${k}: \`${escapeForJS(v)}\``)
    .join(',\n');

  const previewUri = buildPreviewDataUri(icon.weights);

  const iconJS = `import createIcon from '../createIcon.js';

/**
 * @component
 * @name ${icon.pascal}
 * @description Reicon SVG icon component for Qwik.
 * @preview ![${icon.pascal}](${previewUri}) - https://reicon.dev/icons/${icon.kebab}
 * @see https://reicon.dev/docs - Documentation
 * @param {import('../createIcon').IconProps} props - Reicon icon props and any valid SVG attribute
 * @returns {import('@builder.io/qwik').JSXOutput} Qwik JSX Output
 */
const ${icon.pascal} = createIcon('${icon.pascal}', {
${wEntries}
});

export { ${icon.pascal} };
export default ${icon.pascal};
`;
  fs.writeFileSync(path.join(SRC, 'icons', `${icon.pascal}.js`), iconJS);

  const iconDTS = `import type { IconComponent } from '../createIcon.js';

/**
 * @component
 * @name ${icon.pascal}
 * @description Reicon SVG icon component for Qwik.
 * @see https://reicon.dev/docs - Documentation
 */
declare const ${icon.pascal}: IconComponent;
export { ${icon.pascal} };
export default ${icon.pascal};
`;
  fs.writeFileSync(path.join(SRC, 'icons', `${icon.pascal}.d.ts`), iconDTS);

  barrelExports.push(`export { ${icon.pascal} } from './icons/${icon.pascal}.js';`);
  dtsExports.push(`export { ${icon.pascal} } from './icons/${icon.pascal}.js';`);
}

fs.writeFileSync(
  path.join(SRC, 'index.js'),
  `// Auto-generated barrel - do not edit\nexport { createIcon } from './createIcon.js';\n\n${barrelExports.join('\n')}\n`,
);
fs.writeFileSync(
  path.join(SRC, 'index.d.ts'),
  `// Auto-generated - do not edit\nexport { createIcon } from './createIcon.js';\nexport type { IconProps, IconWeight, IconComponent } from './createIcon.js';\n\n${dtsExports.join('\n')}\n`,
);
fs.writeFileSync(path.join(SRC, 'icons', '.gitkeep'), '# Keep directory in Git\n');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });

for (const f of ['createIcon.js', 'createIcon.d.ts', 'index.js', 'index.d.ts']) {
  fs.copyFileSync(path.join(SRC, f), path.join(DIST, f));
}
for (const icon of icons) {
  fs.copyFileSync(path.join(SRC, 'icons', `${icon.pascal}.js`), path.join(DIST, 'icons', `${icon.pascal}.js`));
  fs.copyFileSync(path.join(SRC, 'icons', `${icon.pascal}.d.ts`), path.join(DIST, 'icons', `${icon.pascal}.d.ts`));
}

const srcPkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
const pkg = {
  name: 'reicon-qwik',
  version: srcPkg.version,
  type: 'module',
  description: `Qwik icon components for ${icons.length}+ icons in 2 weights (Outline & Filled). Tree-shakeable, TypeScript-ready.`,
  main: './index.js',
  module: './index.js',
  types: './index.d.ts',
  exports: {
    '.': { import: './index.js', types: './index.d.ts' },
    './icons/*': { import: './icons/*.js', types: './icons/*.d.ts' },
    './createIcon': { import: './createIcon.js', types: './createIcon.d.ts' },
  },
  sideEffects: false,
  files: ['index.js', 'index.d.ts', 'createIcon.js', 'createIcon.d.ts', 'icons/', 'README.md'],
  peerDependencies: { '@builder.io/qwik': '>=1.0.0' },
  keywords: ['icons', 'qwik', 'qwik-icons', 'svg-icons', 'icon-library', 'reicon', 'outline', 'filled', 'tree-shakeable', 'typescript'],
  author: { name: 'devchauhan', email: 'dev@devc.in', url: 'https://devc.in' },
  license: 'MIT',
  repository: { type: 'git', url: 'https://github.com/dqev/reicon.git' },
  bugs: { url: 'https://github.com/dqev/reicon/issues' },
  homepage: 'https://reicon.dev',
};
fs.writeFileSync(path.join(DIST, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');

const readme = `<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Qwik" width="200" />

### Official Reicon package for Qwik - open-source icon library for designers & developers

</div>

## Installation

\`\`\`bash
npm install reicon-qwik
\`\`\`

## Quick Start

\`\`\`tsx
import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex gap-3">
    <Home size={24} color="#9B8AFB" />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} class="text-pink-500" />
  </div>
));
\`\`\`

## License

MIT License - free for commercial and personal use.
`;
fs.writeFileSync(path.join(DIST, 'README.md'), readme);
fs.writeFileSync(path.join(__dirname, '..', 'README.md'), readme);

const nameMap = {};
for (const icon of icons) nameMap[icon.kebab] = icon.pascal;
fs.writeFileSync(path.join(DIST, 'icon-names.json'), JSON.stringify(nameMap, null, 2));

console.log(`Done! Generated ${icons.length} Qwik icons in ${DIST}`);
