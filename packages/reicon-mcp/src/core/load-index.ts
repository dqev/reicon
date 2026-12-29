import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import type { IconIndex, IconWeight, PreparedIconEntry, SearchIndex, SearchIndexIcon } from './types.js';

let cachedFull: IconIndex | null = null;
let cachedSearch: SearchIndex | null = null;

function resolveDataFile(filename: string): string | null {
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    join(here, '..', 'data', filename),
    join(here, '..', '..', 'src', 'data', filename),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      return p;
    }
  }
  return null;
}

function norm(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, ' ');
}

function prepareSearchIndex(categories: string[], rawIcons: SearchIndexIcon[]): SearchIndex {
  const byExact = new Map<string, PreparedIconEntry>();
  const byLower = new Map<string, PreparedIconEntry>();
  const byCompact = new Map<string, PreparedIconEntry>();

  const icons: PreparedIconEntry[] = rawIcons.map((icon) => {
    const entry: PreparedIconEntry = {
      name: icon.name,
      pascal: icon.pascal,
      category: icon.category,
      tags: icon.tags,
      weights: icon.weights,
      nameNorm: icon.name.replace(/-/g, ' '),
      catNorm: icon.category.replace(/-/g, ' ').toLowerCase(),
      tagsNorm: icon.tags.map(norm),
      hasOutline: icon.weights.includes('Outline'),
      hasFilled: icon.weights.includes('Filled'),
    };
    byExact.set(entry.name, entry);
    byLower.set(entry.name.toLowerCase(), entry);
    byCompact.set(entry.pascal.toLowerCase(), entry);
    return entry;
  });

  return { icons, categories, byExact, byLower, byCompact };
}

/**
 * Loads the lightweight metadata-only search index (~311 KB) with precomputed
 * normalized fields and O(1) lookup maps. Zero SVG parsing overhead.
 */
export function loadSearchIndex(): SearchIndex {
  if (cachedSearch) return cachedSearch;

  const slimPath = resolveDataFile('search-index.json');
  if (slimPath) {
    const parsed = JSON.parse(readFileSync(slimPath, 'utf-8')) as {
      categories: string[];
      icons: SearchIndexIcon[];
    };
    cachedSearch = prepareSearchIndex(parsed.categories, parsed.icons);
    return cachedSearch;
  }

  // Fallback if search-index.json wasn't generated
  const full = loadIndex();
  cachedSearch = prepareSearchIndex(
    full.categories,
    full.icons.map((i) => ({
      name: i.name,
      pascal: i.pascal,
      category: i.category,
      tags: i.tags,
      weights: Object.keys(i.weights) as IconWeight[],
    })),
  );
  return cachedSearch;
}

/**
 * Lazily loads the full icon index (8.15 MB with raw SVG geometry).
 * Only needed for view_icon and apply_icon(framework: 'svg').
 */
export function loadIndex(): IconIndex {
  if (cachedFull) return cachedFull;
  const path = resolveDataFile('icon-index.json');
  if (!path) {
    throw new Error('icon-index.json not found. Run npm run build:mcp first.');
  }
  cachedFull = JSON.parse(readFileSync(path, 'utf-8')) as IconIndex;
  return cachedFull;
}
