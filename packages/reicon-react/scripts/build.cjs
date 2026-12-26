#!/usr/bin/env node
/**
 * build.cjs – Generates the `reicon-react` React package from icondata.json
 *
 * Usage:  node packages/reicon-react/scripts/build.cjs  (or: npm run build:react)
 *
 * Output:
 *   src/icons/        Individual React icon files and type declarations (git-ignored)
 *   src/index.js      Barrel ESM exports (git-ignored)
 *   src/index.d.ts    Barrel TypeScript declarations (git-ignored)
 *   dist/             Standard NPM package ready to publish (git-ignored)
 */

const fs = require('fs');
const path = require('path');

// ── paths ──────────────────────────────────────────────────────────────────
const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const TAGS_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-tags.json');
const SRC = path.join(__dirname, '..', 'src');
const DIST = path.join(__dirname, '..', 'dist');

// ── weight short keys ──────────────────────────────────────────────────────
const W_KEY = { Filled: 'F', Outline: 'O' };

// ── helpers ────────────────────────────────────────────────────────────────
function toPascalCase(str) {
  return str
    .split('-')
    .map(s => s.charAt(0).toUpperCase() + s.slice(1))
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

// Fix hardcoded fill="white" → currentColor so user color prop works correctly.
function rewriteColors(svg) {
  return svg.replace(/fill="white"/g, 'fill="currentColor"');
}

function escapeForJS(s) {
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

/**
 * Build a base64 data URI for an inline SVG preview (shown in IDE hover).
 */
function buildPreviewDataUri(weights) {
  const inner = weights['O'] || weights['F'] || '';
  if (!inner) return '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">${inner}</svg>`
    .replace(/currentColor/g, '#e4e4e7')
    .replace(/__RI_SECONDARY__/g, '#9ca3af');
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// ── read data ──────────────────────────────────────────────────────────────
console.log('Reading icondata.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

let TAGS = {};
if (fs.existsSync(TAGS_PATH)) {
  TAGS = JSON.parse(fs.readFileSync(TAGS_PATH, 'utf-8'));
  console.log(`Read ${Object.keys(TAGS).length} tag entries`);
}

// ── collect icons & logos ──────────────────────────────────────────────────
const icons = [];
const seenKebab = new Set();
const pascalLowerSet = new Set();

function collectEntry(catKey, rawKey, item, isLogo = false) {
  let kebab = rawKey;
  if (isLogo && seenKebab.has(kebab)) {
    kebab = `${kebab}-logo`;
  }
  if (seenKebab.has(kebab)) return;
  seenKebab.add(kebab);

  let pascal = toPascalCase(kebab);
  if (pascalLowerSet.has(pascal.toLowerCase())) {
    pascal += toPascalCase(catKey);
  }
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

// ── clean & prepare src/icons ──────────────────────────────────────────────
fs.rmSync(path.join(SRC, 'icons'), { recursive: true, force: true });
fs.mkdirSync(path.join(SRC, 'icons'), { recursive: true });

// ── individual icon files ──────────────────────────────────────────────────
console.log('Generating React component files in src/icons/ …');

const barrelExports = [];
const dtsExports = [];

for (const icon of icons) {
  const wEntries = Object.entries(icon.weights)
    .map(([k, v]) => `  ${k}: \`${escapeForJS(v)}\``)
    .join(',\n');

  const previewUri = buildPreviewDataUri(icon.weights);
  const kebab = icon.kebab;

  // ── icon .js file with JSDoc ──
  const iconJS = `'use client';
import createIcon from '../createIcon.js';

/**
 * @component
 * @name ${icon.pascal}
 * @description Reicon SVG icon component, renders SVG Element with children.
 * @preview ![${icon.pascal}](${previewUri}) - https://reicon.dev/icons/${kebab}
 * @see https://reicon.dev/docs – Documentation
 * @param {import('../createIcon').IconProps} props – Reicon icon props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 */
const ${icon.pascal} = createIcon('${icon.pascal}', {
${wEntries}
});

export { ${icon.pascal} };
export default ${icon.pascal};
`;

  fs.writeFileSync(path.join(SRC, 'icons', `${icon.pascal}.js`), iconJS);

  // ── icon .d.ts file with JSDoc ──
  const iconDTS = `import { IconComponent } from '../createIcon';

/**
 * @component
 * @name ${icon.pascal}
 * @description Reicon SVG icon component, renders SVG Element with children.
 * @preview ![${icon.pascal}](${previewUri}) - https://reicon.dev/icons/${kebab}
 * @see https://reicon.dev/docs – Documentation
 * @param {import('../createIcon').IconProps} props – Reicon icon props and any valid SVG attribute
 * @returns {JSX.Element} JSX Element
 */
declare const ${icon.pascal}: IconComponent;
export { ${icon.pascal} };
export default ${icon.pascal};
`;

  fs.writeFileSync(path.join(SRC, 'icons', `${icon.pascal}.d.ts`), iconDTS);

  barrelExports.push(`export { ${icon.pascal} } from './icons/${icon.pascal}.js';`);
  dtsExports.push(`export { ${icon.pascal} } from './icons/${icon.pascal}.js';`);
}

// ── index.js (ESM barrel in src/) ──────────────────────────────────────────
const indexJS = `// Auto-generated barrel – do not edit
export { createIcon } from './createIcon.js';

${barrelExports.join('\n')}
`;

fs.writeFileSync(path.join(SRC, 'index.js'), indexJS);

// ── index.d.ts (types in src/) ─────────────────────────────────────────────
const indexDTS = `// Auto-generated – do not edit
export { createIcon, IconProps, IconWeight, IconComponent } from './createIcon';

${dtsExports.join('\n')}
`;

fs.writeFileSync(path.join(SRC, 'index.d.ts'), indexDTS);

// ── recreate src/icons/.gitkeep ────────────────────────────────────────────
fs.writeFileSync(path.join(SRC, 'icons', '.gitkeep'), '# Keep directory in Git\n');

// ── clean & prepare dist ───────────────────────────────────────────────────
console.log('Preparing production build in dist/ …');
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'icons'), { recursive: true });

// ── copy src files to dist ─────────────────────────────────────────────────
fs.copyFileSync(path.join(SRC, 'createIcon.js'), path.join(DIST, 'createIcon.js'));
fs.copyFileSync(path.join(SRC, 'createIcon.d.ts'), path.join(DIST, 'createIcon.d.ts'));
fs.copyFileSync(path.join(SRC, 'index.js'), path.join(DIST, 'index.js'));
fs.copyFileSync(path.join(SRC, 'index.d.ts'), path.join(DIST, 'index.d.ts'));

for (const icon of icons) {
  fs.copyFileSync(path.join(SRC, 'icons', `${icon.pascal}.js`), path.join(DIST, 'icons', `${icon.pascal}.js`));
  fs.copyFileSync(path.join(SRC, 'icons', `${icon.pascal}.d.ts`), path.join(DIST, 'icons', `${icon.pascal}.d.ts`));
}

// ── single-weight modules ──────────────────────────────────────────────────
// Every module in icons/ carries both drawings, so a page that only shows one
// weight still downloads the other. `reicon-react/outline` exports each icon
// drawn in Outline alone (`Heart`), and `reicon-react/filled` each icon drawn in
// Filled alone (`HeartFilled`). Neither takes `weight`. The drawing sits under
// the factory's default key, so `strokeWidth` adjusts it exactly as it adjusts
// that weight in the two-weight module. An icon without a drawing in a weight
// (brand logos have only Outline) is left out of that weight's module.
const SINGLE_WEIGHTS = [
  { dir: 'outline', key: 'O', suffix: '' },
  { dir: 'filled', key: 'F', suffix: 'Filled' },
];
for (const { dir, key, suffix } of SINGLE_WEIGHTS) {
  fs.mkdirSync(path.join(DIST, dir), { recursive: true });
  const barrel = [];
  for (const icon of icons) {
    const drawing = icon.weights[key];
    if (!drawing) continue;
    const name = icon.pascal + suffix;
    fs.writeFileSync(
      path.join(DIST, dir, `${icon.pascal}.js`),
      `'use client';\nimport createIcon from '../createIcon.js';\n\nconst ${name} = createIcon('${icon.pascal}', {\n  O: \`${escapeForJS(drawing)}\`,\n});\n\nexport { ${name} };\nexport default ${name};\n`,
    );
    fs.writeFileSync(
      path.join(DIST, dir, `${icon.pascal}.d.ts`),
      `import { SingleWeightIconComponent } from '../createIcon';\n\ndeclare const ${name}: SingleWeightIconComponent;\nexport { ${name} };\nexport default ${name};\n`,
    );
    barrel.push(`export { ${name} } from './${icon.pascal}.js';`);
  }
  fs.writeFileSync(path.join(DIST, dir, 'index.js'), `// Auto-generated barrel – do not edit\n${barrel.join('\n')}\n`);
  fs.writeFileSync(
    path.join(DIST, dir, 'index.d.ts'),
    `// Auto-generated – do not edit\nexport type { SingleWeightIconComponent, SingleWeightIconProps } from '../createIcon';\n${barrel.join('\n')}\n`,
  );
}

// ── package.json ───────────────────────────────────────────────────────────
const srcPkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf-8'));
const pkg = {
  name: 'reicon-react',
  version: srcPkg.version,
  type: 'module',
  description:
    `React icon components for ${icons.length}+ icons in 2 weights (Outline & Filled). Tree-shakeable, TypeScript-ready.`,
  main: './index.js',
  module: './index.js',
  types: './index.d.ts',
  exports: {
    '.': {
      import: './index.js',
      types: './index.d.ts',
    },
    './icons/*': {
      import: './icons/*.js',
      types: './icons/*.d.ts',
    },
    './createIcon': {
      import: './createIcon.js',
      types: './createIcon.d.ts',
    },
    './outline': {
      import: './outline/index.js',
      types: './outline/index.d.ts',
    },
    './outline/*': {
      import: './outline/*.js',
      types: './outline/*.d.ts',
    },
    './filled': {
      import: './filled/index.js',
      types: './filled/index.d.ts',
    },
    './filled/*': {
      import: './filled/*.js',
      types: './filled/*.d.ts',
    },
  },
  sideEffects: false,
  files: ['index.js', 'index.d.ts', 'createIcon.js', 'createIcon.d.ts', 'icons/', 'outline/', 'filled/', 'README.md'],
  peerDependencies: {
    react: '>=16.8.0',
  },
  keywords: [
    'icons',
    'react',
    'react-icons',
    'svg-icons',
    'icon-library',
    'reicon',
    'outline',
    'filled',
    'tree-shakeable',
    'typescript',
  ],
  author: {
    name: 'devchauhan',
    email: 'dev@devc.in',
    url: 'https://devc.in',
  },
  license: 'MIT',
  repository: { type: 'git', url: 'https://github.com/dqev/reicon.git' },
  bugs: { url: 'https://github.com/dqev/reicon/issues' },
  homepage: 'https://reicon.dev',
};

fs.writeFileSync(path.join(DIST, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');

// ── README.md ──────────────────────────────────────────────────────────────
const readme = `<div align="center">

<br/>
<br/>

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon React" width="200" />

<br/>

### Official Reicon package for React – open-source icon library for designers & developers

[![npm](https://img.shields.io/npm/v/reicon-react?style=flat-square&label=reicon-react&color=9B8AFB)](https://www.npmjs.com/package/reicon-react)
[![Docs](https://img.shields.io/badge/Docs-reicon.dev-9B8AFB?style=flat-square)](https://reicon.dev/docs/react)
[![License](https://img.shields.io/badge/License-MIT-9B8AFB?style=flat-square)](https://github.com/dqev/reicon/blob/main/LICENSE)

</div>

<br/>

## Installation

\`\`\`bash
npm install reicon-react
# or
pnpm add reicon-react
# or
yarn add reicon-react
\`\`\`

## Quick Start

\`\`\`tsx
import { Home, Search3, HandHeart } from 'reicon-react';

export default function App() {
  return (
    <div>
      <Home size={24} color="#9B8AFB" />
      <Search3 size={20} weight="Filled" />
      <HandHeart size={24} className="text-purple-500" />
    </div>
  );
}
\`\`\`

### One weight per import

Each component in \`reicon-react\` contains both drawings, so \`weight\` can switch between them. If a page shows an icon in only one weight, import it from \`reicon-react/outline\` or \`reicon-react/filled\`. These modules contain one drawing each and take no \`weight\` prop. Brand logos have only an Outline drawing, so they are only in \`reicon-react/outline\`.

\`\`\`tsx
import { Home } from 'reicon-react/outline';
import { HomeFilled } from 'reicon-react/filled';
// or one module per icon:
import Search3 from 'reicon-react/outline/Search3';
\`\`\`

## Component Props

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| \`size\` | \`number \| string\` | \`24\` | Icon width and height in pixels. |
| \`weight\` | \`'Outline' \| 'Filled'\` | \`'Outline'\` | Visual weight style. |
| \`color\` | \`string\` | \`'currentColor'\` | Icon fill or stroke color. |
| \`className\` | \`string\` | \`undefined\` | Custom CSS classes. |

## License

Free for commercial and personal use under the [MIT License](https://github.com/dqev/reicon/blob/main/LICENSE).

## Credits

Thank you to all the people who contributed and supported Reicon!

<a href="https://github.com/dqev/reicon/stargazers">
  <img src="https://reicon.dev/readme-assets/stargazers.webp" alt="Reicon Stargazers & Contributors" width="800" />
</a>
`;
fs.writeFileSync(path.join(DIST, 'README.md'), readme);
fs.writeFileSync(path.join(__dirname, '..', 'README.md'), readme);

// ── icon name map (for documentation / search) ────────────────────────────
const nameMap = {};
for (const icon of icons) {
  nameMap[icon.kebab] = icon.pascal;
}
fs.writeFileSync(path.join(DIST, 'icon-names.json'), JSON.stringify(nameMap, null, 2));

// ── summary ────────────────────────────────────────────────────────────────
const totalFiles = (icons.length * 2) + 5;
console.log(`\nDone!`);
console.log(`  Icons:       ${icons.length}`);
console.log(`  Weights:     Outline + Filled`);
console.log(`  Files:       ${totalFiles}`);
console.log(`  Output:      ${DIST}`);
console.log(`\nTo publish:`);
console.log(`  cd dist && npm publish --access public`);
