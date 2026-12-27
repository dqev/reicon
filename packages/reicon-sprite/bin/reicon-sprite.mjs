#!/usr/bin/env node
/**
 * reicon-sprite - Tiny zero-dependency CLI to generate subset SVG sprites.
 *
 * Usage:
 *   npx reicon-sprite home heart search3 --out public/icons.svg
 *   npx reicon-sprite home heart --weight filled --out public/icons.svg
 *   npx reicon-sprite home heart --weight both --out public/icons.svg
 *   npx reicon-sprite --scan src/ --out public/icons.svg
 *   npx reicon-sprite --list
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN_EXTS = new Set([
  '.html', '.htm', '.php', '.erb', '.haml', '.slim', '.jinja', '.jinja2', '.j2',
  '.njk', '.hbs', '.mustache', '.ejs', '.pug', '.astro', '.vue', '.svelte',
  '.jsx', '.tsx', '.js', '.mjs', '.cjs', '.ts', '.mts', '.cts', '.md', '.mdx',
  '.templ', '.go', '.rs', '.py', '.rb', '.xml', '.svg',
]);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', 'vendor', 'coverage']);

function printHelp() {
  console.log(`reicon-sprite - Generate tiny subset SVG sprites from Reicon

Usage:
  reicon-sprite <icon...> [options]
  reicon-sprite --scan <path> [options]
  reicon-sprite --list

Options:
  --out <file>       Output SVG sprite path (default: reicon-subset.svg)
  --weight <mode>    outline | filled | both (default: outline)
  --scan <path>      Scan a file or directory for #reicon-<name> usages (repeatable)
  --list             Print all available icon names
  -h, --help         Show this help message

Examples:
  npx reicon-sprite home heart search3 --out public/icons.svg
  npx reicon-sprite home heart --weight both --out public/icons.svg
  npx reicon-sprite --scan src/ --scan templates/ --out public/icons.svg`);
}

function parseArgs(argv) {
  const names = [];
  const scanPaths = [];
  let out = 'reicon-subset.svg';
  let weight = 'outline';
  let list = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      help = true;
    } else if (arg === '--list') {
      list = true;
    } else if (arg === '--out') {
      const val = argv[i + 1];
      if (!val || val.startsWith('-')) throw new Error('Missing path after --out');
      out = val;
      i += 1;
    } else if (arg === '--weight') {
      const val = (argv[i + 1] || '').toLowerCase();
      if (!['outline', 'filled', 'both'].includes(val)) {
        throw new Error(`Invalid --weight "${val}". Expected outline, filled, or both.`);
      }
      weight = val;
      i += 1;
    } else if (arg === '--scan') {
      const val = argv[i + 1];
      if (!val || val.startsWith('-')) throw new Error('Missing path after --scan');
      scanPaths.push(val);
      i += 1;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      names.push(arg.replace(/^#?reicon-/, ''));
    }
  }

  return { names, scanPaths, out, weight, list, help };
}

function walkFiles(target, out = []) {
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    out.push(target);
    return out;
  }
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkFiles(path.join(target, entry.name), out);
    } else if (entry.isFile()) {
      const lower = entry.name.toLowerCase();
      const ext = path.extname(lower);
      if (SCAN_EXTS.has(ext) || lower.endsWith('.blade.php')) {
        out.push(path.join(target, entry.name));
      }
    }
  }
  return out;
}

function scanForSymbolIds(pathsToScan) {
  const found = new Set();
  const re = /#reicon-([a-z0-9][a-z0-9-]*)/gi;
  for (const p of pathsToScan) {
    if (!fs.existsSync(p)) {
      throw new Error(`Scan path not found: ${p}`);
    }
    for (const file of walkFiles(p)) {
      const content = fs.readFileSync(file, 'utf-8');
      for (const m of content.matchAll(re)) {
        found.add(m[1].toLowerCase());
      }
    }
  }
  return [...found];
}

function parseSymbols(spriteSvg) {
  const map = new Map();
  const re = /^[ \t]*(<symbol id="([^"]+)"[\s\S]*?<\/symbol>)[ \t]*$/gm;
  for (const m of spriteSvg.matchAll(re)) {
    map.set(m[2], `  ${m[1]}`);
  }
  return map;
}

function resolveSpritePath() {
  const direct = path.join(PKG_ROOT, 'reicon.svg');
  if (fs.existsSync(direct)) return direct;
  const dist = path.join(PKG_ROOT, 'dist', 'reicon.svg');
  if (fs.existsSync(dist)) return dist;
  throw new Error('Could not find reicon.svg sprite sheet.');
}

function resolveNamesPath() {
  const direct = path.join(PKG_ROOT, 'icon-names.json');
  if (fs.existsSync(direct)) return direct;
  const dist = path.join(PKG_ROOT, 'dist', 'icon-names.json');
  if (fs.existsSync(dist)) return dist;
  throw new Error('Could not find icon-names.json.');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  if (opts.list) {
    const names = JSON.parse(fs.readFileSync(resolveNamesPath(), 'utf-8'));
    console.log(names.join('\n'));
    return;
  }

  if (opts.names.length === 0 && opts.scanPaths.length === 0) {
    printHelp();
    process.exit(1);
  }

  const symbols = parseSymbols(fs.readFileSync(resolveSpritePath(), 'utf-8'));
  const wantedIds = new Set();
  const missing = [];

  // Explicit icon names respect --weight (or explicit -filled suffix)
  for (const raw of opts.names) {
    if (raw.endsWith('-filled')) {
      const id = `reicon-${raw}`;
      if (symbols.has(id)) wantedIds.add(id);
      else missing.push(raw);
      continue;
    }

    const outlineId = `reicon-${raw}`;
    const filledId = `reicon-${raw}-filled`;
    let added = false;

    if (opts.weight === 'outline' || opts.weight === 'both') {
      if (symbols.has(outlineId)) {
        wantedIds.add(outlineId);
        added = true;
      }
    }
    if (opts.weight === 'filled' || opts.weight === 'both') {
      if (symbols.has(filledId)) {
        wantedIds.add(filledId);
        added = true;
      } else if (opts.weight === 'filled' && symbols.has(outlineId)) {
        wantedIds.add(outlineId);
        added = true;
      }
    }

    if (!added) missing.push(raw);
  }

  // Scanned references match exact #reicon-<id> strings used in source files
  if (opts.scanPaths.length > 0) {
    const scanned = scanForSymbolIds(opts.scanPaths);
    for (const raw of scanned) {
      const id = `reicon-${raw}`;
      if (symbols.has(id)) {
        wantedIds.add(id);
      } else {
        missing.push(raw);
      }
    }
  }

  if (missing.length > 0) {
    console.error(`Unknown icon(s): ${[...new Set(missing)].join(', ')}`);
    process.exit(1);
  }

  if (wantedIds.size === 0) {
    console.error('No matching icons found.');
    process.exit(1);
  }

  const sortedIds = [...wantedIds].sort();
  const output = [
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" style="display:none" aria-hidden="true">',
    ...sortedIds.map((id) => symbols.get(id)),
    '</svg>',
    '',
  ].join('\n');

  const outPath = path.resolve(opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, output);

  const kb = (Buffer.byteLength(output) / 1024).toFixed(1);
  console.log(`Wrote ${sortedIds.length} symbol(s) to ${outPath} (${kb} KB)`);
}

try {
  main();
} catch (err) {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}
