#!/usr/bin/env node
/**
 * build.cjs – Generates the verified icon map and publish-ready `dist/` package
 * for `reicon-codemod`.
 *
 * Usage:  node packages/reicon-codemod/scripts/build.cjs  (or: npm run build)
 */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  LUCIDE_ALIASES,
  HEROICONS_ALIASES,
  FEATHER_ALIASES,
} = require('../src/aliases.cjs');

// ── paths ──────────────────────────────────────────────────────────────────
const PKG_ROOT = path.join(__dirname, '..');
const DATA_PATH = path.join(PKG_ROOT, '..', '..', 'data', 'icon-data.json');
const SRC_DIR = path.join(PKG_ROOT, 'src');
const BIN_SRC = path.join(PKG_ROOT, 'bin', 'reicon-codemod.mjs');
const README_SRC = path.join(PKG_ROOT, 'README.md');
const DIST_DIR = path.join(PKG_ROOT, 'dist');

// ── weight short keys (must match packages/reicon-react/scripts/build.cjs) ─
const W_KEY = { Filled: 'F', Outline: 'O' };

// ── exact toPascalCase + dedup logic from reicon-react/scripts/build.cjs ───
function toPascalCase(str) {
  return str
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

function collectValidExports(data) {
  const seenKebab = new Set();
  const pascalLowerSet = new Set();
  const exportsList = [];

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
    for (const [wName, wData] of Object.entries((item && item.weights) || {})) {
      const short = W_KEY[wName];
      if (short && wData && wData.code) {
        weights[short] = true;
      }
    }

    if (Object.keys(weights).length > 0) {
      exportsList.push(pascal);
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

  exportsList.sort((a, b) => a.localeCompare(b));
  return exportsList;
}

function sortObject(obj) {
  const sorted = {};
  for (const key of Object.keys(obj).sort((a, b) => a.localeCompare(b))) {
    sorted[key] = obj[key];
  }
  return sorted;
}

function verifyMap(sectionName, entries, validSet, invalidCollector) {
  for (const [sourceName, targetName] of Object.entries(entries)) {
    if (!validSet.has(targetName)) {
      invalidCollector.push(`${sectionName}.${sourceName} -> "${targetName}"`);
    }
  }
}

// ── main ───────────────────────────────────────────────────────────────────
console.log('Reading data/icon-data.json …');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
const validExports = collectValidExports(data);
const validSet = new Set(validExports);
console.log(`Collected ${validExports.length} valid Reicon PascalCase exports`);

const exact = {};
for (const pascal of validExports) {
  exact[pascal] = pascal;
}

const lucide = sortObject(LUCIDE_ALIASES);
const heroicons = sortObject(HEROICONS_ALIASES);
const feather = sortObject(FEATHER_ALIASES);

// Programmatically verify 100% of targets exist in data/icon-data.json
const invalid = [];
verifyMap('exact', exact, validSet, invalid);
verifyMap('lucide', lucide, validSet, invalid);
verifyMap('heroicons', heroicons, validSet, invalid);
verifyMap('feather', feather, validSet, invalid);

if (invalid.length > 0) {
  console.error(`\nERROR: Found ${invalid.length} invalid target icon name(s):`);
  for (const entry of invalid) {
    console.error(`  - ${entry}`);
  }
  process.exit(1);
}

const srcPkg = JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf-8'));

const iconMap = {
  version: srcPkg.version,
  totalReiconExports: validExports.length,
  counts: {
    exact: Object.keys(exact).length,
    lucide: Object.keys(lucide).length,
    heroicons: Object.keys(heroicons).length,
    feather: Object.keys(feather).length,
  },
  exact,
  lucide,
  heroicons,
  feather,
};

const iconMapJson = JSON.stringify(iconMap, null, 2) + '\n';

// Write src/icon-map.json
fs.mkdirSync(SRC_DIR, { recursive: true });
fs.writeFileSync(path.join(SRC_DIR, 'icon-map.json'), iconMapJson);

// Prepare clean dist/
fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(DIST_DIR, 'bin'), { recursive: true });

// Copy CLI binary and ensure executable permissions
const binDist = path.join(DIST_DIR, 'bin', 'reicon-codemod.mjs');
fs.copyFileSync(BIN_SRC, binDist);
fs.chmodSync(binDist, 0o755);
fs.chmodSync(BIN_SRC, 0o755);

// Write dist/icon-map.json
fs.writeFileSync(path.join(DIST_DIR, 'icon-map.json'), iconMapJson);

// Copy README.md
fs.copyFileSync(README_SRC, path.join(DIST_DIR, 'README.md'));

// Emit publish-ready dist/package.json
const distPkg = {
  name: srcPkg.name,
  version: srcPkg.version,
  type: 'module',
  description: srcPkg.description,
  bin: {
    'reicon-codemod': './bin/reicon-codemod.mjs',
  },
  files: ['bin/', 'icon-map.json', 'README.md'],
  engines: srcPkg.engines,
  keywords: srcPkg.keywords,
  author: srcPkg.author,
  license: srcPkg.license,
  repository: srcPkg.repository,
  bugs: srcPkg.bugs,
  homepage: srcPkg.homepage,
};
fs.writeFileSync(path.join(DIST_DIR, 'package.json'), JSON.stringify(distPkg, null, 2) + '\n');

console.log('\nBuild verified and complete!');
console.log(`  Exact matches:     ${iconMap.counts.exact}`);
console.log(`  Lucide aliases:    ${iconMap.counts.lucide}`);
console.log(`  Heroicons aliases: ${iconMap.counts.heroicons}`);
console.log(`  Feather aliases:   ${iconMap.counts.feather}`);
console.log(`  Invalid targets:   0`);
console.log(`  Output:            ${DIST_DIR}`);
console.log('\nTo publish:');
console.log('  cd dist && npm publish --access public');
