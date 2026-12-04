#!/usr/bin/env node
/**
 * sync-icon-names.mjs
 *
 * Regenerates:
 *   - scripts/icon-names.json
 *   - data/icons-names-categories.json
 *   - data/filled.json
 * from data/icon-data.json (supporting both `icons.categories` + `logos.logos`
 * and legacy `categories` layouts).
 *
 * Called automatically at the start of `npm run build` and `npm run sync:icons`.
 */

import { existsSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../data/icon-data.json');
const OUT_NAMES_PATH = resolve(__dirname, 'icon-names.json');
const OUT_CATS_PATH = resolve(__dirname, '../data/icons-names-categories.json');
const OUT_FILLED_PATH = resolve(__dirname, '../data/filled.json');

function toPascalCase(str) {
  return str.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');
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
  return inner.replace(/fill="white"/g, 'fill="currentColor"');
}

const data = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));

// Preserve existing tags from data/filled.json when available
const existingFilledTags = new Map();
if (existsSync(OUT_FILLED_PATH)) {
  try {
    const oldFilled = JSON.parse(readFileSync(OUT_FILLED_PATH, 'utf-8'));
    for (const iconsObj of Object.values(oldFilled.categories || {})) {
      if (!iconsObj || typeof iconsObj !== 'object') continue;
      for (const [iconKey, entry] of Object.entries(iconsObj)) {
        if (Array.isArray(entry?.tags) && entry.tags.length > 0 && !existingFilledTags.has(iconKey)) {
          existingFilledTags.set(iconKey, entry.tags);
        }
      }
    }
  } catch {
    /* ignore malformed existing filled.json */
  }
}

const nameMap = {};
const nameCategories = [];
const filledCategories = {};
const seenKebab = new Set();
const pascalLowerSet = new Set();

function addEntry(catKey, rawKey, item, isLogo = false) {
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

  nameMap[kebab] = pascal;
  nameCategories.push({ name: kebab, category: catKey });

  const filledSource = isLogo
    ? (item.weights?.Filled?.code || item.weights?.Outline?.code)
    : (item.weights?.Filled?.code || item.weights?.Outline?.code);

  if (filledSource) {
    if (!filledCategories[catKey]) filledCategories[catKey] = {};
    const code = stripSvgWrapper(filledSource);
    const tags = new Set();
    if (Array.isArray(item.description)) {
      for (const t of item.description) {
        if (t) tags.add(String(t));
      }
    }
    const prevTags = existingFilledTags.get(kebab) || existingFilledTags.get(rawKey);
    if (prevTags) {
      for (const t of prevTags) {
        if (t) tags.add(String(t));
      }
    }
    if (isLogo) {
      if (item.name) tags.add(String(item.name).toLowerCase());
      if (item.slug) tags.add(String(item.slug).toLowerCase());
      tags.add('logo');
      tags.add('brand');
    }

    const entry = { code };
    if (tags.size > 0) {
      entry.tags = [...tags];
    }
    filledCategories[catKey][kebab] = entry;
  }
}

const iconCats = data.icons?.categories || data.categories || {};
for (const [catKey, catData] of Object.entries(iconCats)) {
  const iconsObj = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
  if (!iconsObj || typeof iconsObj !== 'object') continue;
  for (const [iconKey, icon] of Object.entries(iconsObj)) {
    addEntry(catKey, iconKey, icon, false);
  }
}

const logosObj = data.logos?.logos || {};
for (const [logoKey, logo] of Object.entries(logosObj)) {
  const slug = logo?.slug || logoKey;
  addEntry('logos', slug, logo, true);
}

const sortedNames = Object.fromEntries(
  Object.entries(nameMap).sort(([a], [b]) => a.localeCompare(b))
);
nameCategories.sort((a, b) => a.name.localeCompare(b.name));

writeFileSync(OUT_NAMES_PATH, JSON.stringify(sortedNames, null, 2) + '\n', 'utf-8');
writeFileSync(OUT_CATS_PATH, JSON.stringify(nameCategories, null, 2) + '\n', 'utf-8');
writeFileSync(OUT_FILLED_PATH, JSON.stringify({ categories: filledCategories }, null, 2) + '\n', 'utf-8');

const count = Object.keys(sortedNames).length;
console.log(`sync-icon-names: wrote ${count} entries to scripts/icon-names.json, data/icons-names-categories.json, and data/filled.json`);
