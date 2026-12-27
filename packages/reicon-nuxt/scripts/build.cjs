#!/usr/bin/env node
/**
 * build.cjs – Builds the `reicon-nuxt` Nuxt 3/4 module package from data/icon-data.json
 *
 * Usage: node packages/reicon-nuxt/scripts/build.cjs
 *
 * Output (dist/ – git-ignored, ready for `npm publish --access public`):
 *   dist/package.json
 *   dist/module.mjs
 *   dist/module.d.ts
 *   dist/runtime/reicon-component.mjs
 *   dist/runtime/reicon-component.d.ts
 *   dist/icon-names.json
 *   dist/README.md
 */

const fs = require('fs');
const path = require('path');

// ── paths ──────────────────────────────────────────────────────────────────
const PKG_ROOT = path.join(__dirname, '..');
const DATA_PATH = path.join(PKG_ROOT, '..', '..', 'data', 'icon-data.json');
const SRC = path.join(PKG_ROOT, 'src');
const DIST = path.join(PKG_ROOT, 'dist');

// ── weight short keys (must match packages/reicon-vue/scripts/build.cjs) ──
const W_KEY = { Filled: 'F', Outline: 'O' };

// ── helpers (must match packages/reicon-vue/scripts/build.cjs) ────────────
function toPascalCase(str) {
  return str
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

// ── read & collect icons/logos using exact reicon-vue dedup rules ─────────
console.log('Reading icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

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

  const hasWeight = Object.entries(item?.weights || {}).some(
    ([wName, wData]) => Boolean(W_KEY[wName] && wData && wData.code),
  );

  if (hasWeight) {
    icons.push({ kebab, pascal, category: catKey });
  }
}

const iconCats = data.icons?.categories || data.categories || {};
for (const [catKey, catData] of Object.entries(iconCats)) {
  const iconsObj =
    catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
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

// ── build icon name map & collision alias map ──────────────────────────────
const nameMap = {};
const aliases = {};
for (const icon of icons) {
  nameMap[icon.kebab] = icon.pascal;
  if (toPascalCase(icon.kebab) !== icon.pascal) {
    aliases[icon.kebab] = icon.pascal;
  }
}

// ── clean & prepare dist ───────────────────────────────────────────────────
console.log('Preparing production build in dist/ …');
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST, 'runtime'), { recursive: true });

// ── copy module files ──────────────────────────────────────────────────────
fs.copyFileSync(path.join(SRC, 'module.mjs'), path.join(DIST, 'module.mjs'));
fs.copyFileSync(path.join(SRC, 'module.d.ts'), path.join(DIST, 'module.d.ts'));

// ── copy runtime component & sync collision aliases ───────────────────────
const runtimeSrc = fs.readFileSync(
  path.join(SRC, 'runtime', 'reicon-component.mjs'),
  'utf-8',
);
const aliasLines = Object.entries(aliases)
  .map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`)
  .join('\n');
const aliasBlock = aliasLines
  ? `/* @reicon-aliases-start */ {\n${aliasLines}\n} /* @reicon-aliases-end */`
  : `/* @reicon-aliases-start */ {} /* @reicon-aliases-end */`;

const aliasPattern = /\/\* @reicon-aliases-start \*\/[\s\S]*?\/\* @reicon-aliases-end \*\//;
if (!aliasPattern.test(runtimeSrc)) {
  throw new Error('Missing @reicon-aliases marker block in src/runtime/reicon-component.mjs');
}
const syncedRuntime = runtimeSrc.replace(aliasPattern, aliasBlock);

fs.writeFileSync(path.join(DIST, 'runtime', 'reicon-component.mjs'), syncedRuntime);
fs.copyFileSync(
  path.join(SRC, 'runtime', 'reicon-component.d.ts'),
  path.join(DIST, 'runtime', 'reicon-component.d.ts'),
);

// ── icon-names.json ────────────────────────────────────────────────────────
fs.writeFileSync(path.join(DIST, 'icon-names.json'), JSON.stringify(nameMap, null, 2) + '\n');

// ── dist/package.json ──────────────────────────────────────────────────────
const srcPkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf-8'));
const distPkg = {
  name: 'reicon-nuxt',
  version: srcPkg.version,
  type: 'module',
  description: `Official Nuxt 3/4 module for Reicon — ${icons.length}+ SVG icons wrapped from reicon-vue with auto-imports and a dynamic <Reicon> component.`,
  main: './module.mjs',
  module: './module.mjs',
  types: './module.d.ts',
  exports: {
    '.': {
      import: './module.mjs',
      types: './module.d.ts',
    },
    './runtime/reicon-component': {
      import: './runtime/reicon-component.mjs',
      types: './runtime/reicon-component.d.ts',
    },
    './icon-names.json': './icon-names.json',
  },
  sideEffects: false,
  files: ['module.mjs', 'module.d.ts', 'runtime/', 'icon-names.json', 'README.md'],
  peerDependencies: {
    nuxt: '>=3.0.0',
    'reicon-vue': '>=1.1.0',
  },
  keywords: [
    'nuxt',
    'nuxt3',
    'nuxt4',
    'nuxt-module',
    'icons',
    'vue',
    'vue3',
    'svg-icons',
    'icon-library',
    'reicon',
    'auto-import',
    'outline',
    'filled',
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

fs.writeFileSync(path.join(DIST, 'package.json'), JSON.stringify(distPkg, null, 2) + '\n');

// ── README.md ──────────────────────────────────────────────────────────────
const readme = `# Reicon Nuxt

Official **Nuxt 3 / Nuxt 4** module for [Reicon](https://reicon.dev) — wrapping [\`reicon-vue\`](https://npmjs.com/package/reicon-vue) with zero extra runtime bloat, auto-imported prefixed icon components, and a dynamic \`<Reicon />\` component.

## Features

- **${icons.length}+ icons** across **Outline** and **Filled** weights (matching \`reicon-vue\` 100%)
- **Auto-imported named components** with configurable prefix (e.g. \`<ReiconHome />\`, \`<ReiconAltArrowDown />\`)
- **Dynamic \`<Reicon />\` component** supporting kebab-case and PascalCase names
- **Zero extra runtime dependencies** — only peer dependencies on \`nuxt >= 3.0.0\` and \`reicon-vue >= 1.1.0\`
- **SSR-ready** — automatically adds \`reicon-vue\` to \`build.transpile\`
- **Full TypeScript declarations** included

## Install

\`\`\`bash
npm install reicon-nuxt reicon-vue
# or
pnpm add reicon-nuxt reicon-vue
# or
bun add reicon-nuxt reicon-vue
\`\`\`

## Setup

Add \`reicon-nuxt\` to your \`nuxt.config.ts\`:

\`\`\`ts
export default defineNuxtConfig({
  modules: ['reicon-nuxt'],
  reicon: {
    prefix: 'Reicon',
    autoImport: true,
    componentName: 'Reicon',
    defaultSize: 24,
    defaultWeight: 'Outline',
  },
});
\`\`\`

## Usage

### Auto-imported icon components (recommended for tree-shaking)

\`\`\`vue
<template>
  <div>
    <ReiconHome />
    <ReiconShieldCheck :size="32" color="#d97757" />
    <ReiconAltArrowDown weight="Filled" />
  </div>
</template>
\`\`\`

### Dynamic \`<Reicon />\` component

\`\`\`vue
<template>
  <div>
    <Reicon name="home" :size="24" weight="Outline" color="currentColor" />
    <Reicon name="alt-arrow-down" weight="Filled" :size="20" />
    <Reicon name="ShieldCheck" :stroke-width="1.5" />
  </div>
</template>
\`\`\`

If an unknown icon name is passed, \`<Reicon />\` logs a single warning in development and renders nothing instead of throwing.

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| \`prefix\` | \`string\` | \`'Reicon'\` | Prefix for auto-imported named icon components |
| \`autoImport\` | \`boolean\` | \`true\` | Register all ${icons.length}+ named icon components from \`reicon-vue\` |
| \`componentName\` | \`string\` | \`'Reicon'\` | Name of the global dynamic icon component |
| \`defaultSize\` | \`number \\| string\` | \`24\` | Default size exposed in \`runtimeConfig.public.reicon\` |
| \`defaultWeight\` | \`'Outline' \\| 'Filled'\` | \`'Outline'\` | Default weight exposed in \`runtimeConfig.public.reicon\` |

## Dynamic Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| \`name\` | \`string\` | required | Icon name in kebab-case or PascalCase |
| \`size\` | \`number \\| string\` | \`24\` | Icon width & height |
| \`weight\` | \`'Outline' \\| 'Filled'\` | \`'Outline'\` | Icon style variant |
| \`color\` | \`string\` | – | Primary stroke/fill color |
| \`secondaryColor\` | \`string\` | – | Optional secondary icon color |
| \`strokeWidth\` | \`number \\| string\` | – | Override stroke width |

All standard SVG attributes (\`class\`, \`style\`, \`aria-*\`, \`@click\`, etc.) are forwarded.

## License

MIT © [Dev Chauhan](https://devc.in)
`;

fs.writeFileSync(path.join(DIST, 'README.md'), readme);
fs.writeFileSync(path.join(PKG_ROOT, 'README.md'), readme);

// ── summary ────────────────────────────────────────────────────────────────
console.log(`\nDone!`);
console.log(`  Icons:       ${icons.length}`);
console.log(`  Aliases:     ${Object.keys(aliases).length}`);
console.log(`  Output:      ${DIST}`);
console.log(`\nTo publish:`);
console.log(`  cd dist && npm publish --access public`);
