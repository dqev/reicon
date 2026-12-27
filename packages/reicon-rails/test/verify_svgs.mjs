import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PKG_DIR = path.join(import.meta.dirname, '..');
const SVG_DIR = path.join(PKG_DIR, 'lib', 'reicon', 'rails', 'svg');

const svgs = fs.readdirSync(SVG_DIR).filter((f) => f.endsWith('.svg'));
assert.equal(svgs.length, 5334, `Expected 5334 SVG files, got ${svgs.length}`);

for (const name of ['home.svg', 'home-filled.svg', 'arrow.svg', 'amazon.svg', 'search3.svg']) {
  assert.ok(fs.existsSync(path.join(SVG_DIR, name)), `Missing ${name}`);
}

for (const file of svgs) {
  const svg = fs.readFileSync(path.join(SVG_DIR, file), 'utf-8');
  assert.ok(
    svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">'),
    `Malformed SVG open tag in ${file}`,
  );
  assert.ok(svg.trimEnd().endsWith('</svg>'), `Malformed SVG close tag in ${file}`);
  const trimmed = svg.trimEnd();
  assert.ok(!trimmed.includes('\n'), `SVG must be single-line in ${file}`);
  assert.ok(!/fill\s*=\s*["']white["']/i.test(svg), `Raw fill="white" leaked into ${file}`);
  assert.ok(!/<(path|rect|circle|ellipse|line|polygon|polyline|g)[a-zA-Z]+=/.test(svg), `Broken tag in ${file}`);
}

console.log(`reicon-rails SVG verification PASSED (${svgs.length} SVGs checked)`);
