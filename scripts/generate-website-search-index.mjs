#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_PATH = resolve(__dirname, '../data/icon-data.json');
const OUT_PATH = resolve(__dirname, '../apps/web/src/data/search-index.json');

const data = JSON.parse(readFileSync(DATA_PATH, 'utf-8'));

const entries = [];
const seenNames = new Set();

const categories = data.icons?.categories || data.categories || {};
for (const [catKey, catData] of Object.entries(categories)) {
  const icons = catData && typeof catData === 'object' && catData.icons ? catData.icons : catData;
  if (!icons || typeof icons !== 'object') continue;

  for (const [iconKey, icon] of Object.entries(icons)) {
    if (seenNames.has(iconKey)) continue;
    seenNames.add(iconKey);

    const tags = new Set();
    tags.add(iconKey);

    if (Array.isArray(icon.description)) {
      for (const t of icon.description) tags.add(t);
    } else if (typeof icon.description === 'string') {
      tags.add(icon.description);
    }

    for (const part of iconKey.split('-')) {
      if (part.length > 1) tags.add(part);
    }

    entries.push({
      n: iconKey,
      c: catKey,
      t: [...tags],
    });
  }
}

for (const [logoKey, logo] of Object.entries(data.logos?.logos || {})) {
  let slug = logo?.slug || logoKey;
  if (seenNames.has(slug)) {
    slug = `${slug}-logo`;
  }
  if (seenNames.has(slug)) continue;
  seenNames.add(slug);

  const tags = new Set();
  tags.add(slug);
  if (logo?.name) tags.add(String(logo.name).toLowerCase());
  if (logo?.slug) tags.add(String(logo.slug).toLowerCase());
  tags.add('logo');
  tags.add('brand');
  if (Array.isArray(logo?.description)) {
    for (const t of logo.description) tags.add(t);
  }
  for (const part of slug.split('-')) {
    if (part.length > 1) tags.add(part);
  }

  entries.push({
    n: slug,
    c: 'logos',
    t: [...tags],
  });
}

entries.sort((a, b) => a.n.localeCompare(b.n));

writeFileSync(OUT_PATH, JSON.stringify(entries, null, 2) + '\n', 'utf-8');
console.log(`generate-website-search-index: wrote ${entries.length} entries to src/data/search-index.json`);
