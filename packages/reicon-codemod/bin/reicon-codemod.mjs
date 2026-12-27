#!/usr/bin/env node
/**
 * reicon-codemod – Zero-dependency codemod CLI to migrate React icon imports
 * from lucide-react, @heroicons/react, and react-feather to reicon-react.
 *
 * Usage:
 *   npx reicon-codemod <paths...> [--from auto|lucide|heroicons|feather] [--write] [--dry-run] [--report]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_FROM = new Set(['auto', 'lucide', 'heroicons', 'feather']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'build']);
const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.mts', '.cts']);

const SOURCE_LIBRARY_INFO = {
  'lucide-react': { family: 'lucide', isSolid: false },
  '@heroicons/react/24/outline': { family: 'heroicons', isSolid: false },
  '@heroicons/react/20/outline': { family: 'heroicons', isSolid: false },
  '@heroicons/react/24/solid': { family: 'heroicons', isSolid: true },
  '@heroicons/react/20/solid': { family: 'heroicons', isSolid: true },
  'react-feather': { family: 'feather', isSolid: false },
};

const USAGE = `Usage:
  npx reicon-codemod <paths...> [--from auto|lucide|heroicons|feather] [--write] [--dry-run] [--report]

Options:
  --from <lib>   Filter source library: auto (default), lucide, heroicons, feather
  --write        Apply changes to files on disk
  --dry-run      Preview changes without modifying files (default)
  --report       Print detailed per-file migrated and skipped icons
  -h, --help     Show this help message

Supported sources:
  - lucide-react
  - @heroicons/react/24/outline, @heroicons/react/20/outline
  - @heroicons/react/24/solid, @heroicons/react/20/solid (adds weight="Filled")
  - react-feather`;

function loadIconMap() {
  const distPath = path.resolve(__dirname, '..', 'icon-map.json');
  const srcPath = path.resolve(__dirname, '..', 'src', 'icon-map.json');
  const mapPath = fs.existsSync(distPath) ? distPath : srcPath;
  if (!fs.existsSync(mapPath)) {
    console.error('Error: icon-map.json not found. Run `npm run build` first.');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(mapPath, 'utf-8'));
}

function parseArgs(argv) {
  const options = {
    paths: [],
    from: 'auto',
    write: false,
    dryRun: false,
    report: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      options.help = true;
      continue;
    }
    if (arg === '--write') {
      options.write = true;
      continue;
    }
    if (arg === '--dry-run') {
      options.dryRun = true;
      continue;
    }
    if (arg === '--report') {
      options.report = true;
      continue;
    }
    if (arg === '--from') {
      const value = argv[++i];
      if (!value || value.startsWith('-')) {
        return { error: 'Missing value for --from. Expected: auto, lucide, heroicons, or feather.' };
      }
      if (!ALLOWED_FROM.has(value)) {
        return {
          error: `Invalid value "${value}" for --from. Expected one of: auto, lucide, heroicons, feather.`,
        };
      }
      options.from = value;
      continue;
    }
    if (arg.startsWith('--from=')) {
      const value = arg.slice('--from='.length);
      if (!ALLOWED_FROM.has(value)) {
        return {
          error: `Invalid value "${value}" for --from. Expected one of: auto, lucide, heroicons, feather.`,
        };
      }
      options.from = value;
      continue;
    }
    if (arg.startsWith('-')) {
      return { error: `Unknown flag: ${arg}` };
    }
    options.paths.push(arg);
  }

  if (options.help) {
    return { options };
  }

  if (options.paths.length === 0) {
    return { error: 'No target paths provided.' };
  }

  // Safety: --dry-run overrides --write if both are supplied.
  if (options.dryRun && options.write) {
    options.write = false;
  }

  return { options };
}

function collectFiles(targetPaths) {
  const files = [];
  const seen = new Set();

  function walk(currentPath) {
    const resolved = path.resolve(currentPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Path does not exist: ${currentPath}`);
    }
    const stat = fs.statSync(resolved);
    if (stat.isDirectory()) {
      const base = path.basename(resolved);
      if (SKIP_DIRS.has(base)) return;
      for (const entry of fs.readdirSync(resolved, { withFileTypes: true })) {
        if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) continue;
        walk(path.join(resolved, entry.name));
      }
      return;
    }
    if (!stat.isFile()) return;
    if (resolved.endsWith('.d.ts')) return;
    const ext = path.extname(resolved).toLowerCase();
    if (!SOURCE_EXTENSIONS.has(ext)) return;
    if (!seen.has(resolved)) {
      seen.add(resolved);
      files.push(resolved);
    }
  }

  for (const p of targetPaths) {
    walk(p);
  }

  files.sort((a, b) => a.localeCompare(b));
  return files;
}

function resolveTargetIcon(iconMap, family, importedName) {
  if (family === 'lucide') {
    return iconMap.lucide[importedName] || iconMap.exact[importedName] || null;
  }
  if (family === 'feather') {
    return iconMap.feather[importedName] || iconMap.exact[importedName] || null;
  }
  if (family === 'heroicons') {
    if (iconMap.heroicons[importedName]) {
      return iconMap.heroicons[importedName];
    }
    if (importedName.endsWith('Icon')) {
      const base = importedName.slice(0, -4);
      if (base && (iconMap.heroicons[base] || iconMap.exact[base])) {
        return iconMap.heroicons[base] || iconMap.exact[base];
      }
    }
    return iconMap.exact[importedName] || null;
  }
  return null;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function isIdentChar(ch) {
  return ch !== undefined && /[A-Za-z0-9_$]/.test(ch);
}

/**
 * Parse comma-separated named import specifiers, preserving raw text for unmapped
 * or inline `type` specifiers.
 */
function parseImportSpecifiers(rawBody) {
  const specs = [];
  for (const chunk of rawBody.split(',')) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;

    // Inline type specifier: `type Foo` or `type Foo as Bar`
    if (/^type\s+/.test(trimmed)) {
      specs.push({ raw: trimmed, isType: true, imported: null, local: null, isAliased: false });
      continue;
    }

    const match = trimmed.match(/^([A-Za-z_$][A-Za-z0-9_$]*)(?:\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*))?$/);
    if (!match) {
      specs.push({ raw: trimmed, isType: true, imported: null, local: null, isAliased: false });
      continue;
    }

    const imported = match[1];
    const local = match[2] || match[1];
    specs.push({
      raw: trimmed,
      isType: false,
      imported,
      local,
      isAliased: Boolean(match[2]),
    });
  }
  return specs;
}

function formatImportSpec(imported, local) {
  return imported === local ? imported : `${imported} as ${local}`;
}

/**
 * Skip a string literal ('...', "...") or JS comment (//..., /*...*\/) starting at `i`.
 * Returns the index immediately after the token, or -1 if `i` does not start one.
 */
function skipTriviaOrString(src, i) {
  const ch = src[i];
  const next = src[i + 1];

  // Line comment
  if (ch === '/' && next === '/') {
    const nl = src.indexOf('\n', i + 2);
    return nl === -1 ? src.length : nl + 1;
  }

  // Block comment
  if (ch === '/' && next === '*') {
    const end = src.indexOf('*/', i + 2);
    return end === -1 ? src.length : end + 2;
  }

  // Single or double quoted string
  if (ch === '"' || ch === "'") {
    let j = i + 1;
    while (j < src.length) {
      if (src[j] === '\\') {
        j += 2;
        continue;
      }
      if (src[j] === ch) {
        return j + 1;
      }
      j++;
    }
    return src.length;
  }

  return -1;
}

/**
 * Scan from just after `<TagName` to find the end index (exclusive) of the JSX opening
 * tag (`>`), respecting strings, comments, template literals, and nested `{...}` braces.
 */
function findJsxOpeningTagEnd(src, startIndex) {
  let i = startIndex;
  let braceDepth = 0;

  while (i < src.length) {
    const skipped = skipTriviaOrString(src, i);
    if (skipped !== -1) {
      i = skipped;
      continue;
    }

    const ch = src[i];

    // Template literal
    if (ch === '`') {
      i++;
      while (i < src.length) {
        if (src[i] === '\\') {
          i += 2;
          continue;
        }
        if (src[i] === '`') {
          i++;
          break;
        }
        if (src[i] === '$' && src[i + 1] === '{') {
          i += 2;
          let tplDepth = 1;
          while (i < src.length && tplDepth > 0) {
            const innerSkip = skipTriviaOrString(src, i);
            if (innerSkip !== -1) {
              i = innerSkip;
              continue;
            }
            if (src[i] === '{') tplDepth++;
            else if (src[i] === '}') tplDepth--;
            i++;
          }
          continue;
        }
        i++;
      }
      continue;
    }

    if (ch === '{') {
      braceDepth++;
      i++;
      continue;
    }
    if (ch === '}') {
      if (braceDepth > 0) braceDepth--;
      i++;
      continue;
    }
    if (ch === '>' && braceDepth === 0) {
      return i + 1;
    }
    i++;
  }

  return -1;
}

/**
 * Check whether an attribute slice (outside braces and strings) already contains `weight=`.
 */
function hasWeightProp(attrText) {
  let i = 0;
  let braceDepth = 0;
  while (i < attrText.length) {
    const skipped = skipTriviaOrString(attrText, i);
    if (skipped !== -1) {
      i = skipped;
      continue;
    }
    const ch = attrText[i];
    if (ch === '{') {
      braceDepth++;
      i++;
      continue;
    }
    if (ch === '}') {
      if (braceDepth > 0) braceDepth--;
      i++;
      continue;
    }
    if (braceDepth === 0 && attrText.startsWith('weight', i)) {
      const before = attrText[i - 1];
      if (!isIdentChar(before)) {
        let j = i + 6;
        while (j < attrText.length && /\s/.test(attrText[j])) j++;
        if (attrText[j] === '=') {
          return true;
        }
      }
    }
    i++;
  }
  return false;
}

/**
 * Rewrite JSX opening and closing tags for tracked local component names while
 * skipping strings and comments, and respecting word boundaries.
 */
function rewriteJsxUsages(source, renameMap, solidLocals) {
  if (renameMap.size === 0 && solidLocals.size === 0) {
    return source;
  }

  const tracked = new Set([...renameMap.keys(), ...solidLocals]);
  let out = '';
  let i = 0;

  while (i < source.length) {
    const skipped = skipTriviaOrString(source, i);
    if (skipped !== -1) {
      out += source.slice(i, skipped);
      i = skipped;
      continue;
    }

    if (source[i] === '`') {
      // Walk template literal while still rewriting JSX inside `${...}` expressions.
      const tplStart = i;
      i++;
      let segmentStart = tplStart;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === '`') {
          i++;
          out += source.slice(segmentStart, i);
          break;
        }
        if (source[i] === '$' && source[i + 1] === '{') {
          out += source.slice(segmentStart, i + 2);
          i += 2;
          const exprStart = i;
          let depth = 1;
          while (i < source.length && depth > 0) {
            const innerSkip = skipTriviaOrString(source, i);
            if (innerSkip !== -1) {
              i = innerSkip;
              continue;
            }
            if (source[i] === '{') depth++;
            else if (source[i] === '}') depth--;
            i++;
          }
          const exprEnd = depth === 0 ? i - 1 : i;
          out += rewriteJsxUsages(source.slice(exprStart, exprEnd), renameMap, solidLocals);
          if (depth === 0) out += '}';
          segmentStart = i;
          continue;
        }
        i++;
      }
      if (i >= source.length && segmentStart < source.length) {
        out += source.slice(segmentStart);
      }
      continue;
    }

    if (source[i] === '<') {
      // Closing tag: </LocalName>
      if (source[i + 1] === '/') {
        let j = i + 2;
        while (j < source.length && /\s/.test(source[j])) j++;
        let k = j;
        while (k < source.length && isIdentChar(source[k])) k++;
        const tagName = source.slice(j, k);
        if (tracked.has(tagName) && (source[k] === '>' || /\s/.test(source[k] || ''))) {
          const newName = renameMap.get(tagName) || tagName;
          out += source.slice(i, j) + newName;
          i = k;
          continue;
        }
      } else {
        // Opening tag: <LocalName ...> or <LocalName ... />
        const j = i + 1;
        let k = j;
        while (k < source.length && isIdentChar(source[k])) k++;
        const tagName = source.slice(j, k);
        const after = source[k];
        if (tracked.has(tagName) && (after === '/' || after === '>' || /\s/.test(after || ''))) {
          const newName = renameMap.get(tagName) || tagName;
          const tagEnd = findJsxOpeningTagEnd(source, k);
          if (tagEnd !== -1) {
            const attrSlice = source.slice(k, tagEnd - 1);
            const needsWeight = solidLocals.has(tagName) && !hasWeightProp(attrSlice);
            out += `<${newName}${needsWeight ? ' weight="Filled"' : ''}${attrSlice}>`;
            i = tagEnd;
            continue;
          }
        }
      }
    }

    out += source[i];
    i++;
  }

  return out;
}

/**
 * Strip comments, strings, import lines, and JSX tags for `localName` to detect
 * whether `localName` has any non-JSX identifier references in code.
 */
function hasNonJsxReference(codeWithoutTargetImports, localName) {
  let cleaned = '';
  let i = 0;

  while (i < codeWithoutTargetImports.length) {
    const skipped = skipTriviaOrString(codeWithoutTargetImports, i);
    if (skipped !== -1) {
      cleaned += ' ';
      i = skipped;
      continue;
    }

    const ch = codeWithoutTargetImports[i];

    // Strip template literal static text, keep `${...}` expressions
    if (ch === '`') {
      cleaned += ' ';
      i++;
      while (i < codeWithoutTargetImports.length) {
        if (codeWithoutTargetImports[i] === '\\') {
          i += 2;
          continue;
        }
        if (codeWithoutTargetImports[i] === '`') {
          i++;
          break;
        }
        if (codeWithoutTargetImports[i] === '$' && codeWithoutTargetImports[i + 1] === '{') {
          i += 2;
          cleaned += ' ';
          let depth = 1;
          while (i < codeWithoutTargetImports.length && depth > 0) {
            const innerSkip = skipTriviaOrString(codeWithoutTargetImports, i);
            if (innerSkip !== -1) {
              cleaned += ' ';
              i = innerSkip;
              continue;
            }
            const c = codeWithoutTargetImports[i];
            if (c === '{') depth++;
            else if (c === '}') depth--;
            cleaned += c;
            i++;
          }
          continue;
        }
        i++;
      }
      continue;
    }

    // Ignore exact JSX tag name `<localName` and `</localName`
    if (ch === '<') {
      const isClosing = codeWithoutTargetImports[i + 1] === '/';
      let j = isClosing ? i + 2 : i + 1;
      if (isClosing) {
        while (j < codeWithoutTargetImports.length && /\s/.test(codeWithoutTargetImports[j])) j++;
      }
      if (codeWithoutTargetImports.startsWith(localName, j)) {
        const after = codeWithoutTargetImports[j + localName.length];
        if (isClosing ? after === '>' || /\s/.test(after || '') : after === '/' || after === '>' || /\s/.test(after || '')) {
          cleaned += codeWithoutTargetImports.slice(i, j) + ' '.repeat(localName.length);
          i = j + localName.length;
          continue;
        }
      }
    }

    cleaned += ch;
    i++;
  }

  const re = new RegExp(`(?<![A-Za-z0-9_$])${escapeRegExp(localName)}(?![A-Za-z0-9_$])`);
  return re.test(cleaned);
}

/**
 * Collect local identifier names declared in existing imports / top-level bindings
 * so renaming e.g. `BellIcon` -> `Bell` never collides with an existing `Bell`.
 */
function collectExistingLocals(source, excludedRanges) {
  const locals = new Set();

  // Other named imports
  const importRegex = /\bimport\s+(?!type\s)([^;'"]+?)\s+from\s+(['"])([^'"]+)\2/g;
  let m;
  while ((m = importRegex.exec(source)) !== null) {
    const start = m.index;
    const end = m.index + m[0].length;
    if (excludedRanges.some((r) => start >= r.start && end <= r.end)) continue;

    const clause = m[1].trim();
    const braceMatch = clause.match(/\{([\s\S]*)\}/);
    if (braceMatch) {
      for (const spec of parseImportSpecifiers(braceMatch[1])) {
        if (!spec.isType && spec.local) locals.add(spec.local);
      }
    }
    const defaultPart = clause.replace(/\{[\s\S]*\}/, '').replace(/,/g, '').trim();
    if (defaultPart && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(defaultPart)) {
      locals.add(defaultPart);
    }
    const nsMatch = defaultPart.match(/\*\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
    if (nsMatch) locals.add(nsMatch[1]);
  }

  // Common declarations: const/let/var/function/class/type/interface
  const declRegex = /\b(?:const|let|var|function|class|type|interface|enum)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
  while ((m = declRegex.exec(source)) !== null) {
    locals.add(m[1]);
  }

  return locals;
}

/**
 * Transform a single source file. Returns `{ changed, code, migrated, skipped }`.
 */
function transformSource(source, iconMap, fromFilter) {
  // Match named ES imports (single- or multi-line), intentionally skipping `import type { ... }`.
  const importRegex =
    /^([ \t]*)import\s*\{([\s\S]*?)\}\s*from\s*(['"])([^'"]+)\3([ \t]*;?)([ \t]*\r?\n)?/gm;

  const targetMatches = [];
  const reiconMatches = [];
  let match;

  while ((match = importRegex.exec(source)) !== null) {
    const [full, indent, rawBody, quote, moduleName, semi, newline] = match;
    const start = match.index;
    const end = match.index + full.length;

    if (moduleName === 'reicon-react') {
      reiconMatches.push({
        start,
        end,
        full,
        indent,
        specs: parseImportSpecifiers(rawBody),
        quote,
        semi,
        newline: newline || '',
      });
      continue;
    }

    const libInfo = SOURCE_LIBRARY_INFO[moduleName];
    if (!libInfo) continue;
    if (fromFilter !== 'auto' && libInfo.family !== fromFilter) continue;

    targetMatches.push({
      start,
      end,
      full,
      indent,
      rawBody,
      specs: parseImportSpecifiers(rawBody),
      quote,
      moduleName,
      semi,
      newline: newline || '',
      family: libInfo.family,
      isSolid: libInfo.isSolid,
    });
  }

  if (targetMatches.length === 0) {
    return { changed: false, code: source, migrated: [], skipped: [] };
  }

  // First pass: resolve which specifiers map to valid Reicon exports.
  const excludedRanges = targetMatches.map((m) => ({ start: m.start, end: m.end }));
  const reservedLocals = collectExistingLocals(source, excludedRanges);

  // Strip target import statements when scanning for non-JSX identifier references.
  let codeWithoutTargetImports = '';
  let cursor = 0;
  for (const tm of targetMatches) {
    codeWithoutTargetImports += source.slice(cursor, tm.start);
    codeWithoutTargetImports += ' '.repeat(tm.end - tm.start);
    cursor = tm.end;
  }
  codeWithoutTargetImports += source.slice(cursor);

  const migrated = [];
  const skipped = [];
  const renameMap = new Map();
  const solidLocals = new Set();
  const addedReiconSpecs = [];
  const existingReiconKeys = new Set();

  for (const rm of reiconMatches) {
    for (const s of rm.specs) {
      if (!s.isType && s.imported && s.local) {
        existingReiconKeys.add(formatImportSpec(s.imported, s.local));
      } else if (s.raw) {
        existingReiconKeys.add(s.raw);
      }
    }
  }

  // Reserve unmapped locals first so mapped icons never collide with them.
  for (const tm of targetMatches) {
    tm.keptSpecs = [];
    tm.mappedSpecs = [];
    for (const spec of tm.specs) {
      if (spec.isType) {
        tm.keptSpecs.push(spec.raw);
        continue;
      }
      const target = resolveTargetIcon(iconMap, tm.family, spec.imported);
      if (!target) {
        tm.keptSpecs.push(spec.raw);
        skipped.push({
          source: tm.moduleName,
          imported: spec.imported,
          local: spec.local,
          reason: 'unmapped',
        });
      } else {
        tm.mappedSpecs.push({ ...spec, target });
      }
    }
    for (const kept of tm.keptSpecs) {
      const m = kept.match(/^(?:type\s+)?[A-Za-z_$][A-Za-z0-9_$]*(?:\s+as\s+([A-Za-z_$][A-Za-z0-9_$]*))?$/);
      if (m) {
        const local = m[1] || kept.replace(/^type\s+/, '').trim();
        reservedLocals.add(local);
      }
    }
  }

  // Decide final local names for mapped specs.
  for (const tm of targetMatches) {
    for (const spec of tm.mappedSpecs) {
      let finalLocal;

      if (spec.isAliased) {
        // Always preserve explicit user alias (`import { Search as SearchIcon }`)
        finalLocal = spec.local;
      } else if (spec.local === spec.target) {
        finalLocal = spec.local;
      } else {
        // Can we rename local identifier (e.g. BellIcon -> Bell, Loader2 -> Loader)?
        const collides = reservedLocals.has(spec.target);
        const nonJsxRef = hasNonJsxReference(codeWithoutTargetImports, spec.local);
        if (!collides && !nonJsxRef) {
          finalLocal = spec.target;
          renameMap.set(spec.local, spec.target);
        } else {
          finalLocal = spec.local;
        }
      }

      reservedLocals.add(finalLocal);

      if (tm.isSolid) {
        solidLocals.add(finalLocal);
      }

      const specText = formatImportSpec(spec.target, finalLocal);
      if (!existingReiconKeys.has(specText)) {
        existingReiconKeys.add(specText);
        addedReiconSpecs.push(specText);
      }

      migrated.push({
        source: tm.moduleName,
        imported: spec.imported,
        local: spec.local,
        target: spec.target,
        finalLocal,
        isSolid: tm.isSolid,
      });
    }
  }

  if (migrated.length === 0) {
    return { changed: false, code: source, migrated, skipped };
  }

  // Detect line ending style
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  const primaryMatch = targetMatches[0];
  const mergedIntoExisting = reiconMatches.length > 0;

  // Build replacements for import statements
  const replacements = [];

  if (mergedIntoExisting) {
    const rm = reiconMatches[0];
    const allSpecs = [
      ...rm.specs.map((s) => (s.isType ? s.raw : formatImportSpec(s.imported, s.local))),
      ...addedReiconSpecs,
    ];
    // Preserve existing quote/semi/indent
    const mergedText = `${rm.indent}import { ${allSpecs.join(', ')} } from ${rm.quote}reicon-react${rm.quote}${rm.semi}${rm.newline}`;
    replacements.push({ start: rm.start, end: rm.end, text: mergedText });
  }

  for (let idx = 0; idx < targetMatches.length; idx++) {
    const tm = targetMatches[idx];
    const lines = [];

    if (tm.keptSpecs.length > 0) {
      lines.push(
        `${tm.indent}import { ${tm.keptSpecs.join(', ')} } from ${tm.quote}${tm.moduleName}${tm.quote}${tm.semi}`,
      );
    }

    if (!mergedIntoExisting && tm === primaryMatch && addedReiconSpecs.length > 0) {
      lines.push(
        `${tm.indent}import { ${addedReiconSpecs.join(', ')} } from ${tm.quote}reicon-react${tm.quote}${tm.semi}`,
      );
    }

    const replacementText = lines.length > 0 ? lines.join(eol) + (tm.newline || '') : '';
    replacements.push({ start: tm.start, end: tm.end, text: replacementText });
  }

  // Apply replacements from end to start so offsets stay valid.
  replacements.sort((a, b) => b.start - a.start);
  let updated = source;
  for (const rep of replacements) {
    updated = updated.slice(0, rep.start) + rep.text + updated.slice(rep.end);
  }

  // Rewrite JSX tags (using post-import local names? Wait: renameMap keys are ORIGINAL local names,
  // and solidLocals stores FINAL local names! So rename first, then inject weight="Filled" on final names
  // OR pass final names carefully.)
  // To avoid any overlap when a local name is both renamed and solid, track solid by original local name.
  const solidOriginalLocals = new Set();
  for (const m of migrated) {
    if (m.isSolid) {
      solidOriginalLocals.add(m.local);
    }
  }
  updated = rewriteJsxUsages(updated, renameMap, solidOriginalLocals);

  return {
    changed: updated !== source,
    code: updated,
    migrated,
    skipped,
  };
}

function main() {
  const { options, error } = parseArgs(process.argv.slice(2));
  if (error) {
    console.error(`Error: ${error}\n`);
    console.error(USAGE);
    process.exit(1);
  }
  if (options.help) {
    console.log(USAGE);
    process.exit(0);
  }

  const iconMap = loadIconMap();
  let files;
  try {
    files = collectFiles(options.paths);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }

  const isDryRun = !options.write;
  const cwd = process.cwd();

  let filesChanged = 0;
  let totalMigrated = 0;
  let totalSkipped = 0;
  const fileReports = [];

  for (const file of files) {
    const source = fs.readFileSync(file, 'utf-8');
    const result = transformSource(source, iconMap, options.from);

    if (result.migrated.length === 0 && result.skipped.length === 0) {
      continue;
    }

    totalMigrated += result.migrated.length;
    totalSkipped += result.skipped.length;

    if (result.changed) {
      filesChanged++;
      if (!isDryRun) {
        fs.writeFileSync(file, result.code, 'utf-8');
      }
    }

    fileReports.push({
      file: path.relative(cwd, file) || file,
      changed: result.changed,
      migrated: result.migrated,
      skipped: result.skipped,
    });
  }

  // Print summary
  const modeLabel = isDryRun ? 'DRY RUN (no files modified)' : 'WRITE MODE (files updated)';
  console.log(`\nreicon-codemod — ${modeLabel}`);
  console.log(`Source filter:  ${options.from}`);
  console.log(`Files scanned:  ${files.length}`);
  console.log(`Files changed:  ${filesChanged}`);
  console.log(`Icons migrated: ${totalMigrated}`);
  console.log(`Icons skipped:  ${totalSkipped}`);

  if (options.report && fileReports.length > 0) {
    console.log('\nDetailed report:');
    for (const report of fileReports) {
      const status = report.changed ? (isDryRun ? '[would update]' : '[updated]') : '[unchanged]';
      console.log(`\n  ${status} ${report.file}`);
      if (report.migrated.length > 0) {
        console.log('    Migrated:');
        for (const m of report.migrated) {
          const solidNote = m.isSolid ? ' (weight="Filled")' : '';
          const renameNote = m.imported !== m.target || m.local !== m.finalLocal ? ` -> ${m.target}` : '';
          console.log(`      - ${m.imported} (${m.source})${renameNote}${solidNote}`);
        }
      }
      if (report.skipped.length > 0) {
        console.log('    Skipped (preserved in original import):');
        for (const s of report.skipped) {
          console.log(`      - ${s.imported} (${s.source}) [${s.reason}]`);
        }
      }
    }
  } else if (totalSkipped > 0) {
    const skippedNames = new Set();
    for (const report of fileReports) {
      for (const s of report.skipped) {
        skippedNames.add(`${s.imported} (${s.source})`);
      }
    }
    console.log('\nUnmapped icons preserved:');
    for (const name of [...skippedNames].sort((a, b) => a.localeCompare(b))) {
      console.log(`  - ${name}`);
    }
  }

  if (isDryRun && filesChanged > 0) {
    console.log('\nRun again with --write to apply these changes.');
  }
}

main();
