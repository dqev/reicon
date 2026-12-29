#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const DATA_PATH = path.join(__dirname, '..', '..', '..', 'data', 'icon-data.json');
const INDEX_OUT = path.join(ROOT, 'src', 'data', 'icon-index.json');
const SEARCH_INDEX_OUT = path.join(ROOT, 'src', 'data', 'search-index.json');
const MODEL_SRC = path.join(ROOT, 'src', 'data', 'model.bin');
const DIST_DATA = path.join(ROOT, 'dist', 'data');
const DIST_INDEX = path.join(DIST_DATA, 'icon-index.json');
const DIST_SEARCH_INDEX = path.join(DIST_DATA, 'search-index.json');
const DIST_MODEL = path.join(DIST_DATA, 'model.bin');

function generateTags(name, description) {
  const tags = new Set();
  for (const t of description) tags.add(t);
  const parts = name.split('-');
  for (const part of parts) {
    if (part.length > 1) tags.add(part);
  }
  return [...tags];
}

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

function buildIndex(data) {
  const icons = [];
  const categorySet = new Set();
  const seenKebab = new Set();
  const pascalLowerSet = new Set();

  function collectEntry(catKey, rawKey, item, isLogo = false) {
    let kebab = rawKey;
    if (isLogo && seenKebab.has(kebab)) {
      kebab = `${kebab}-logo`;
    }
    if (seenKebab.has(kebab)) return;
    seenKebab.add(kebab);

    categorySet.add(catKey);

    let pascal = toPascalCase(kebab);
    if (pascalLowerSet.has(pascal.toLowerCase())) {
      pascal += toPascalCase(catKey);
    }
    pascalLowerSet.add(pascal.toLowerCase());

    const weights = {};
    for (const wName of ['Outline', 'Filled']) {
      const wData = item.weights?.[wName];
      if (wData?.code) {
        weights[wName] = {
          code: rewriteColors(stripSvgWrapper(wData.code)),
          viewBox: '0 0 24 24',
        };
      }
    }

    if (Object.keys(weights).length > 0) {
      const baseDesc = Array.isArray(item.description) ? [...item.description] : [];
      if (isLogo) {
        if (item.name) baseDesc.push(String(item.name).toLowerCase());
        baseDesc.push('logo', 'brand');
      }
      icons.push({
        name: kebab,
        pascal,
        category: catKey,
        tags: generateTags(kebab, baseDesc),
        weights,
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

  icons.sort((a, b) => a.name.localeCompare(b.name));

  return {
    icons,
    categories: [...categorySet].sort(),
  };
}

console.log('Building reicon-mcp …');

const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
const index = buildIndex(data);

const searchIndex = {
  categories: index.categories,
  icons: index.icons.map((i) => ({
    name: i.name,
    pascal: i.pascal,
    category: i.category,
    tags: i.tags,
    weights: Object.keys(i.weights),
  })),
};

fs.mkdirSync(path.dirname(INDEX_OUT), { recursive: true });
fs.writeFileSync(INDEX_OUT, JSON.stringify(index) + '\n');
fs.writeFileSync(SEARCH_INDEX_OUT, JSON.stringify(searchIndex) + '\n');

fs.mkdirSync(DIST_DATA, { recursive: true });
fs.copyFileSync(INDEX_OUT, DIST_INDEX);
fs.copyFileSync(SEARCH_INDEX_OUT, DIST_SEARCH_INDEX);
if (fs.existsSync(MODEL_SRC)) {
  fs.copyFileSync(MODEL_SRC, DIST_MODEL);
  console.log('Copied model.bin to dist/data/model.bin');
}

const searchKb = Math.round(fs.statSync(SEARCH_INDEX_OUT).size / 1024);
console.log(`Wrote ${index.icons.length} icons to icon-index.json + search-index.json (${searchKb} KB)`);

execSync('node ../../node_modules/typescript/bin/tsc -p tsconfig.json', { cwd: ROOT, stdio: 'inherit' });

const srcPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'));
const pkg = {
  name: 'reicon-mcp',
  version: srcPkg.version,
  type: 'module',
  description: 'MCP server and CLI for browsing and applying Reicon icons.',
  bin: {
    'reicon-mcp': 'bin/run.cjs',
  },
  main: './server/index.js',
  files: ['bin', 'cli', 'server', 'core', 'data', 'README.md', 'LICENSE'],
  scripts: {
    build: 'node scripts/build.cjs',
  },
  keywords: ['reicon', 'icons', 'mcp', 'model-context-protocol', 'svg'],
  author: 'Dev Chauhan',
  license: 'MIT',
  repository: {
    type: 'git',
    url: 'https://github.com/dqev/reicon.git',
    directory: 'packages/reicon-mcp',
  },
  homepage: 'https://reicon.dev',
  bugs: {
    url: 'https://github.com/dqev/reicon/issues',
  },
  dependencies: {
    '@modelcontextprotocol/sdk': '^1.12.0',
    'gpu-icons-search': '^0.2.0',
    'zod': '^3.24.0',
  },
  engines: {
    node: '>=18',
  },
};

fs.writeFileSync(path.join(ROOT, 'dist', 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
fs.copyFileSync(path.join(ROOT, 'README.md'), path.join(ROOT, 'dist', 'README.md'));
fs.copyFileSync(path.join(ROOT, 'LICENSE'), path.join(ROOT, 'dist', 'LICENSE'));
fs.cpSync(path.join(ROOT, 'bin'), path.join(ROOT, 'dist', 'bin'), { recursive: true });
fs.chmodSync(path.join(ROOT, 'dist', 'bin', 'run.cjs'), 0o755);

console.log('reicon-mcp build complete');
