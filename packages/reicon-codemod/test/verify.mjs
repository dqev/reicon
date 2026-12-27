#!/usr/bin/env node
/**
 * Comprehensive verification suite for `reicon-codemod`.
 *
 * Tests:
 * 1. 100% of mapped target PascalCase names exist in `data/icon-data.json`
 *    (using the exact same `toPascalCase` + dedup logic as `packages/reicon-react/scripts/build.cjs`).
 * 2. Dry-run mode (default) does NOT modify files and reports planned changes.
 * 3. `--write` mode applies updates cleanly to disk.
 * 4. Lucide migration (aliased imports, renamed icons, unmapped preservation, word boundary safety).
 * 5. Heroicons solid migration (`weight="Filled"` injected, `Icon` suffix stripped, no duplicate weight).
 * 6. Heroicons outline migration (24/outline & 20/outline, NO `weight="Filled"`).
 * 7. Feather migration (`--from feather`).
 * 8. Directory skipping (`node_modules`, `.git`, `dist`, `build`).
 * 9. Merging into an existing `reicon-react` import & collision / non-JSX reference safety.
 * 10. Invalid CLI flags and missing arguments exit with non-zero status.
 * 11. `dist/` package layout ready for `npm publish --access public`.
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PKG_ROOT = path.resolve(__dirname, '..');
const DATA_PATH = path.resolve(PKG_ROOT, '..', '..', 'data', 'icon-data.json');
const SRC_MAP_PATH = path.join(PKG_ROOT, 'src', 'icon-map.json');
const DIST_DIR = path.join(PKG_ROOT, 'dist');
const DIST_BIN = path.join(DIST_DIR, 'bin', 'reicon-codemod.mjs');
const DIST_MAP_PATH = path.join(DIST_DIR, 'icon-map.json');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

function runCli(args, cwd = PKG_ROOT, binPath = DIST_BIN) {
  try {
    const stdout = execFileSync(process.execPath, [binPath, ...args], {
      cwd,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 0, stdout, stderr: '' };
  } catch (err) {
    return {
      status: err.status ?? 1,
      stdout: err.stdout?.toString() ?? '',
      stderr: err.stderr?.toString() ?? '',
    };
  }
}

function getValidReiconExports() {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
  const W_KEY = { Filled: 'F', Outline: 'O' };
  const toPascalCase = (str) =>
    str
      .split('-')
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join('');

  const seenKebab = new Set();
  const pascalLowerSet = new Set();
  const valid = new Set();

  function collectEntry(catKey, rawKey, item, isLogo = false) {
    let kebab = rawKey;
    if (isLogo && seenKebab.has(kebab)) kebab = `${kebab}-logo`;
    if (seenKebab.has(kebab)) return;
    seenKebab.add(kebab);
    let pascal = toPascalCase(kebab);
    if (pascalLowerSet.has(pascal.toLowerCase())) pascal += toPascalCase(catKey);
    pascalLowerSet.add(pascal.toLowerCase());
    const hasWeight = Object.entries(item?.weights || {}).some(
      ([wName, wData]) => W_KEY[wName] && wData?.code,
    );
    if (hasWeight) valid.add(pascal);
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

  return valid;
}

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'reicon-codemod-test-'));
}

console.log('Running reicon-codemod verification suite…\n');

// 1. Validate dist layout & map integrity
test('dist/ contains publish-ready files', () => {
  for (const rel of ['package.json', 'bin/reicon-codemod.mjs', 'icon-map.json', 'README.md']) {
    assert.ok(fs.existsSync(path.join(DIST_DIR, rel)), `Missing dist/${rel}`);
  }
  const distPkg = JSON.parse(fs.readFileSync(path.join(DIST_DIR, 'package.json'), 'utf-8'));
  assert.equal(distPkg.name, 'reicon-codemod');
  assert.equal(distPkg.version, '1.0.0');
  assert.equal(distPkg.type, 'module');
  assert.equal(distPkg.dependencies, undefined, 'Expected zero runtime dependencies');
  assert.equal(distPkg.engines?.node, '>=18');
  assert.equal(distPkg.bin?.['reicon-codemod'], './bin/reicon-codemod.mjs');
});

test('100% of icon-map.json target PascalCase names exist in data/icon-data.json', () => {
  const validExports = getValidReiconExports();
  assert.equal(validExports.size, 2707, `Expected 2707 Reicon exports, got ${validExports.size}`);

  const srcMap = JSON.parse(fs.readFileSync(SRC_MAP_PATH, 'utf-8'));
  const distMap = JSON.parse(fs.readFileSync(DIST_MAP_PATH, 'utf-8'));
  assert.deepEqual(srcMap, distMap, 'src/icon-map.json and dist/icon-map.json must match');

  assert.equal(Object.keys(distMap.exact).length, 2707);

  for (const section of ['exact', 'lucide', 'heroicons', 'feather']) {
    const entries = Object.entries(distMap[section]);
    assert.ok(entries.length > 0, `Section ${section} should not be empty`);
    for (const [from, to] of entries) {
      assert.ok(
        validExports.has(to),
        `Invalid mapping in ${section}: "${from}" -> "${to}" does not exist in data/icon-data.json`,
      );
    }
  }
});

// 2. Dry-run safety
test('default dry-run mode does not modify files', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'App.tsx');
    const original = `import { Search, AlertTriangle } from 'lucide-react';\nexport const App = () => <><Search /><AlertTriangle /></>;\n`;
    fs.writeFileSync(file, original);

    const res = runCli([tmp, '--report']);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /DRY RUN/);
    assert.match(res.stdout, /Icons migrated:\s+2/);
    assert.equal(fs.readFileSync(file, 'utf-8'), original, 'dry-run must NOT modify file');

    const explicitDry = runCli([tmp, '--write', '--dry-run']);
    assert.equal(explicitDry.status, 0);
    assert.equal(fs.readFileSync(file, 'utf-8'), original, '--dry-run must override --write');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 3. Lucide migration: aliases, renames, unmapped preservation, word boundary safety, type specifier preservation
test('Lucide migration handles aliases, renames, unmapped icons, and word boundaries', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'Toolbar.tsx');
    const input = [
      `import { type LucideIcon, Search as SearchIcon, Loader2, ExternalLink, SomeFutureUnmappedIcon, MoreVertical } from 'lucide-react';`,
      `import type { LucideProps } from 'lucide-react';`,
      `// <Loader2 /> should NOT change inside comment`,
      `const note = "<Loader2 /> should NOT change inside string";`,
      `const Loader2Custom = () => null;`,
      `export function Toolbar({ icon }: { icon?: LucideIcon; props?: LucideProps }) {`,
      `  return (`,
      `    <div>`,
      `      <SearchIcon className="w-4 h-4" />`,
      `      <Loader2 className="animate-spin" onClick={(e) => console.log(e)} />`,
      `      <Loader2Custom />`,
      `      <ExternalLink />`,
      `      <MoreVertical />`,
      `      <SomeFutureUnmappedIcon />`,
      `    </div>`,
      `  );`,
      `}`,
      ``,
    ].join('\n');
    fs.writeFileSync(file, input);

    const res = runCli([file, '--from', 'lucide', '--write', '--report']);
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /WRITE MODE/);
    assert.match(res.stdout, /Icons migrated:\s+4/);
    assert.match(res.stdout, /Icons skipped:\s+1/);

    const output = fs.readFileSync(file, 'utf-8');
    assert.match(
      output,
      /import \{ type LucideIcon, SomeFutureUnmappedIcon \} from 'lucide-react';/,
    );
    assert.match(
      output,
      /import \{ Search as SearchIcon, Loader, SquareShare, MoreVCircle \} from 'reicon-react';/,
    );
    assert.match(output, /import type \{ LucideProps \} from 'lucide-react';/);
    assert.match(output, /\/\/ <Loader2 \/> should NOT change inside comment/);
    assert.match(output, /const note = "<Loader2 \/> should NOT change inside string";/);
    assert.match(output, /const Loader2Custom = \(\) => null;/);
    assert.match(output, /<Loader2Custom \/>/);
    assert.match(output, /<SearchIcon className="w-4 h-4" \/>/);
    assert.match(output, /<Loader className="animate-spin" onClick=\{\(e\) => console\.log\(e\)\} \/>/);
    assert.match(output, /<SquareShare \/>/);
    assert.match(output, /<MoreVCircle \/>/);
    assert.match(output, /<SomeFutureUnmappedIcon \/>/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 4. Heroicons solid migration (24/solid & 20/solid)
test('Heroicons solid adds weight="Filled" and strips Icon suffix without duplicating weight', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'Status.tsx');
    const input = [
      `import { BellIcon, ExclamationTriangleIcon as WarnIcon, StarIcon } from '@heroicons/react/24/solid';`,
      `import { XMarkIcon } from '@heroicons/react/20/solid';`,
      `export function Status() {`,
      `  return (`,
      `    <div>`,
      `      <BellIcon className="h-5 w-5" />`,
      `      <WarnIcon className="h-5 w-5" />`,
      `      <StarIcon weight="Outline" />`,
      `      <XMarkIcon></XMarkIcon>`,
      `    </div>`,
      `  );`,
      `}`,
      ``,
    ].join('\n');
    fs.writeFileSync(file, input);

    const res = runCli([file, '--write']);
    assert.equal(res.status, 0, res.stderr);

    const output = fs.readFileSync(file, 'utf-8');
    assert.match(
      output,
      /import \{ Bell, AlertTriangle as WarnIcon, Star, X \} from 'reicon-react';/,
    );
    assert.ok(!output.includes('@heroicons/react'), 'All mapped Heroicons imports should be rewritten');
    assert.match(output, /<Bell weight="Filled" className="h-5 w-5" \/>/);
    assert.match(output, /<WarnIcon weight="Filled" className="h-5 w-5" \/>/);
    assert.match(output, /<Star weight="Outline" \/>/, 'Existing weight prop must not be duplicated');
    assert.match(output, /<X weight="Filled"><\/X>/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 5. Heroicons outline migration (24/outline & 20/outline)
test('Heroicons outline strips Icon suffix and does NOT add weight="Filled"', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'Header.tsx');
    const input = [
      `import { MagnifyingGlassIcon, Bars3Icon } from '@heroicons/react/24/outline';`,
      `import { ChevronDownIcon } from '@heroicons/react/20/outline';`,
      `export function Header() {`,
      `  return <nav><MagnifyingGlassIcon /><Bars3Icon /><ChevronDownIcon /></nav>;`,
      `}`,
      ``,
    ].join('\n');
    fs.writeFileSync(file, input);

    const res = runCli([file, '--from=heroicons', '--write']);
    assert.equal(res.status, 0, res.stderr);

    const output = fs.readFileSync(file, 'utf-8');
    assert.match(output, /import \{ Search, Menu, ChevronDown \} from 'reicon-react';/);
    assert.match(output, /<Search \/><Menu \/><ChevronDown \/>/);
    assert.ok(!output.includes('weight="Filled"'), 'Outline icons must not receive weight="Filled"');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 6. Feather migration & --from filter
test('Feather migration works and respects --from filter', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'Actions.jsx');
    const input = [
      `import { Edit, Trash2, Mail, EyeOff, ArrowLeft, ArrowRight } from 'react-feather';`,
      `import { Bell } from 'lucide-react';`,
      `export function Actions() {`,
      `  return <><Edit /><Trash2 /><Mail /><EyeOff /><ArrowLeft /><ArrowRight /><Bell /></>;`,
      `}`,
      ``,
    ].join('\n');
    fs.writeFileSync(file, input);

    const res = runCli([file, '--from', 'feather', '--write']);
    assert.equal(res.status, 0, res.stderr);

    const output = fs.readFileSync(file, 'utf-8');
    assert.match(
      output,
      /import \{ Edit, Trash2, Envelope, EyeOff, ArrowLeft, ArrowRight \} from 'reicon-react';/,
    );
    assert.match(
      output,
      /import \{ Bell \} from 'lucide-react';/,
      'Non-matching source library must stay untouched when --from feather is set',
    );
    assert.match(output, /<Envelope \/>/);
    assert.match(output, /<Trash2 \/>/);
    assert.match(output, /<Edit \/>/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 7. Merge into existing reicon-react import & preserve alias on non-JSX reference / collision
test('merges into existing reicon-react import and keeps alias on non-JSX reference or collision', () => {
  const tmp = makeTempDir();
  try {
    const file = path.join(tmp, 'Nav.tsx');
    const input = [
      `import { Home } from 'reicon-react';`,
      `import { BellIcon, TrashIcon } from '@heroicons/react/24/outline';`,
      `const Trash = () => <span />;`,
      `export const nav = [{ icon: BellIcon, label: 'Alerts' }];`,
      `export const Nav = () => <><Home /><BellIcon /><TrashIcon /><Trash /></>;`,
      ``,
    ].join('\n');
    fs.writeFileSync(file, input);

    const res = runCli([file, '--write']);
    assert.equal(res.status, 0, res.stderr);

    const output = fs.readFileSync(file, 'utf-8');
    assert.match(
      output,
      /import \{ Home, Bell as BellIcon, Trash as TrashIcon \} from 'reicon-react';/,
    );
    assert.match(output, /const nav = \[\{ icon: BellIcon, label: 'Alerts' \}\];/);
    assert.match(output, /<Home \/><BellIcon \/><TrashIcon \/><Trash \/>/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 8. Directory skip rules
test('skips node_modules, .git, dist, and build directories', () => {
  const tmp = makeTempDir();
  try {
    const srcFile = path.join(tmp, 'src', 'index.tsx');
    fs.mkdirSync(path.dirname(srcFile), { recursive: true });
    fs.writeFileSync(srcFile, `import { Plus } from 'lucide-react';\nexport const A = () => <Plus />;\n`);

    const ignored = ['node_modules', '.git', 'dist', 'build'];
    for (const dir of ignored) {
      const f = path.join(tmp, dir, 'ignored.tsx');
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, `import { Plus } from 'lucide-react';\nexport const B = () => <Plus />;\n`);
    }

    const res = runCli([tmp, '--write']);
    assert.equal(res.status, 0, res.stderr);
    assert.match(fs.readFileSync(srcFile, 'utf-8'), /from 'reicon-react'/);
    for (const dir of ignored) {
      const f = path.join(tmp, dir, 'ignored.tsx');
      assert.match(fs.readFileSync(f, 'utf-8'), /from 'lucide-react'/, `${dir}/ should be skipped`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// 9. CLI error handling & exit codes
test('invalid flags, invalid --from, missing path, and no args exit non-zero', () => {
  assert.notEqual(runCli([]).status, 0, 'No args should exit non-zero');
  assert.notEqual(runCli(['--unknown-flag', '.']).status, 0, 'Unknown flag should exit non-zero');
  assert.notEqual(runCli(['--from', 'fontawesome', '.']).status, 0, 'Invalid --from should exit non-zero');
  assert.notEqual(runCli(['--from']).status, 0, 'Missing --from value should exit non-zero');
  assert.notEqual(runCli(['/definitely/does/not/exist-reicon-test']).status, 0, 'Missing path should exit non-zero');
  assert.equal(runCli(['--help']).status, 0, '--help should exit 0');
});

console.log(`\nCompleted: ${passed} passed, ${process.exitCode ? 'with failures' : '0 errors'}.`);
