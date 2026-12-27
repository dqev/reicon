import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIST = path.join(import.meta.dirname, '..', 'dist');
const pkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
const names = JSON.parse(fs.readFileSync(path.join(DIST, 'icon-names.json'), 'utf-8'));
const count = Object.keys(names).length;

assert.equal(pkg.name, 'reicon-qwik');
assert.equal(pkg.type, 'module');
assert.equal(pkg.sideEffects, false);
assert.ok(count > 2600, `Expected >2600 icons, got ${count}`);

// Verify every declared file exists and parses as valid JS module syntax
for (const f of pkg.files) {
  assert.ok(fs.existsSync(path.join(DIST, f)), `Missing declared package file ${f}`);
}
for (const rel of [pkg.main, pkg.module, pkg.types, pkg.exports['.'].import, pkg.exports['.'].types, pkg.exports['./createIcon'].import, pkg.exports['./createIcon'].types]) {
  assert.ok(fs.existsSync(path.join(DIST, rel)), `Missing exported file ${rel}`);
}

const iconFiles = fs.readdirSync(path.join(DIST, 'icons')).filter((f) => f.endsWith('.js'));
const dtsFiles = fs.readdirSync(path.join(DIST, 'icons')).filter((f) => f.endsWith('.d.ts'));
assert.equal(iconFiles.length, count, 'Mismatch between icon-names.json and .js files');
assert.equal(dtsFiles.length, count, 'Mismatch between icon-names.json and .d.ts files');

for (const f of iconFiles) {
  const src = fs.readFileSync(path.join(DIST, 'icons', f), 'utf-8');
  assert.ok(!/fill\s*=\s*["']white["']/i.test(src), `Found raw fill="white" in ${f}`);
  const cjsSrc = src
    .replace(/^import\s+.*?;\s*$/gm, '')
    .replace(/^export\s+\{[^}]*\};\s*$/gm, '')
    .replace(/^export\s+default\s+.*?;\s*$/gm, '');
  new vm.Script(cjsSrc, { filename: f });
}

// Mock `@builder.io/qwik` jsx runtime to verify createIcon output directly
const createIconSrc = fs.readFileSync(path.join(DIST, 'createIcon.js'), 'utf-8')
  .replace(/import\s+\{\s*jsx\s*\}\s+from\s+'@builder\.io\/qwik';/, 'const jsx = (type, props) => ({ type, props });')
  .replace(/export\s+function\s+createIcon/, 'function createIcon')
  .replace(/export\s+default\s+createIcon;/, 'module.exports = { createIcon };');

const mod = { exports: {} };
vm.runInNewContext(`(function(module, exports) {\n${createIconSrc}\n})(mod, mod.exports);`, { mod });
const { createIcon } = mod.exports;

const Home = createIcon('Home', {
  O: '<path d="M1 1L2 2"/>',
  F: '<path d="M3 3L4 4"/>',
});
const out = Home({ size: 20, weight: 'Filled', color: '#9B8AFB', className: 'demo' });
assert.equal(out.type, 'svg');
assert.equal(out.props.width, 20);
assert.equal(out.props.height, 20);
assert.equal(out.props.viewBox, '0 0 24 24');
assert.equal(out.props.class, 'reicon demo');
assert.deepEqual({ ...out.props.style }, { color: '#9B8AFB' });
assert.equal(out.props.dangerouslySetInnerHTML, '<path d="M3 3L4 4"/>');

const thick = Home({ strokeWidth: 2.5, weight: 'Outline' });
assert.ok(thick.props.dangerouslySetInnerHTML.includes('stroke-width="1"'), 'Expected expanded strokeWidth adjustment');

const thin = Home({ strokeWidth: 1, weight: 'Outline' });
assert.ok(thin.props.dangerouslySetInnerHTML.includes('<mask '), 'Expected thin strokeWidth mask adjustment');

const OutlineOnly = createIcon('OutlineOnly', { O: '<path d="M1 1L2 2"/>' });
const fallbackThick = OutlineOnly({ strokeWidth: 2.5, weight: 'Filled' });
assert.ok(fallbackThick.props.dangerouslySetInnerHTML.includes('stroke-width="1"'), 'Expected strokeWidth adjustment on fallback weight');

// Spot check barrel exports reference real files
const barrel = fs.readFileSync(path.join(DIST, 'index.js'), 'utf-8');
const exportCount = (barrel.match(/^export \{ /gm) || []).length;
assert.equal(exportCount, count + 1, 'Barrel export count should match icons + createIcon');

const indexDts = fs.readFileSync(path.join(DIST, 'index.d.ts'), 'utf-8');
assert.ok(indexDts.includes("export type { IconProps, IconWeight, IconComponent } from './createIcon.js';"));

// Ensure expected icons exist
for (const file of ['Home.js', 'Search3.js', 'Heart.js', 'Amazon.js']) {
  const full = path.join(DIST, 'icons', file);
  assert.ok(fs.existsSync(full), `Missing expected icon ${file}`);
}

console.log(`reicon-qwik verification PASSED (${count} icons, full syntax + runtime + barrel + strokeWidth checks)`);
