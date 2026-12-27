import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const DIST = path.join(import.meta.dirname, '..', 'dist');
const names = JSON.parse(fs.readFileSync(path.join(DIST, 'icon-names.json'), 'utf-8'));

assert.ok(names.length > 2600, `Expected >2600 icon names, got ${names.length}`);

for (const file of ['outline.svg', 'filled.svg', 'reicon.svg', 'reicon.css', 'index.d.ts', 'package.json']) {
  assert.ok(fs.existsSync(path.join(DIST, file)), `Missing ${file}`);
}

const pkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
for (const file of [...pkg.files, pkg.types]) {
  assert.ok(fs.existsSync(path.join(DIST, file)), `Missing declared file ${file}`);
}

const outline = fs.readFileSync(path.join(DIST, 'outline.svg'), 'utf-8');
const filled = fs.readFileSync(path.join(DIST, 'filled.svg'), 'utf-8');
const combined = fs.readFileSync(path.join(DIST, 'reicon.svg'), 'utf-8');

assert.ok(outline.startsWith('<svg ') && outline.trimEnd().endsWith('</svg>'));
assert.ok(filled.startsWith('<svg ') && filled.trimEnd().endsWith('</svg>'));
assert.ok(combined.startsWith('<svg ') && combined.trimEnd().endsWith('</svg>'));

const oCount = (outline.match(/<symbol /g) || []).length;
const fCount = (filled.match(/<symbol /g) || []).length;
const cCount = (combined.match(/<symbol /g) || []).length;

assert.ok(oCount > 2600, `Expected >2600 outline symbols, got ${oCount}`);
assert.ok(fCount > 2500, `Expected >2500 filled symbols, got ${fCount}`);
assert.equal(cCount, oCount + fCount, 'Combined sprite should equal outline + filled symbols');

// Ensure no duplicate IDs (across all elements), no broken tags, and no raw fill="white"
for (const [label, svg] of [['outline.svg', outline], ['filled.svg', filled], ['reicon.svg', combined]]) {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `Duplicate element IDs found in ${label}`);
  assert.ok(!/fill\s*=\s*["']white["']/i.test(svg), `Raw fill="white" leaked into ${label}`);
  assert.ok(!/<(path|rect|circle|ellipse|line|polygon|polyline|g|symbol)[a-zA-Z]+=/.test(svg), `Broken tag found in ${label}`);
}

const dtsLines = fs.readFileSync(path.join(DIST, 'index.d.ts'), 'utf-8').trim().split('\n');
assert.equal(dtsLines[1], 'export type ReiconName =');
assert.equal(dtsLines.length, names.length + 2, 'index.d.ts should declare all icon names');
assert.ok(!dtsLines.some((l) => l.includes('declare const iconNames')), 'Should not declare nonexistent runtime iconNames');

assert.ok(combined.includes('id="reicon-home"'));
assert.ok(combined.includes('id="reicon-home-filled"'));
assert.ok(combined.includes('id="reicon-search3"'));

// CLI subset builder verification
const binPath = path.join(DIST, 'bin', 'reicon-sprite.mjs');
assert.ok(fs.existsSync(binPath), 'Missing dist/bin/reicon-sprite.mjs');
assert.equal(pkg.bin?.['reicon-sprite'], './bin/reicon-sprite.mjs');

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'reicon-sprite-cli-'));
try {
  // 1) Explicit outline subset
  const out1 = path.join(tmpDir, 'outline-subset.svg');
  execFileSync(process.execPath, [binPath, 'home', 'heart', '--out', out1]);
  const s1 = fs.readFileSync(out1, 'utf-8');
  assert.equal((s1.match(/<symbol /g) || []).length, 2);
  assert.ok(s1.includes('id="reicon-home"') && s1.includes('id="reicon-heart"'));
  assert.ok(Buffer.byteLength(s1) < 10 * 1024, 'Subset sprite should be tiny (<10KB)');

  // 2) Both weights
  const out2 = path.join(tmpDir, 'both-subset.svg');
  execFileSync(process.execPath, [binPath, 'home', 'heart', '--weight', 'both', '--out', out2]);
  const s2 = fs.readFileSync(out2, 'utf-8');
  assert.equal((s2.match(/<symbol /g) || []).length, 4);
  assert.ok(s2.includes('id="reicon-home-filled"') && s2.includes('id="reicon-heart-filled"'));

  // 3) Auto-scan directory
  const scanDir = path.join(tmpDir, 'src');
  fs.mkdirSync(scanDir, { recursive: true });
  fs.writeFileSync(
    path.join(scanDir, 'index.html'),
    '<svg><use href="/icons.svg#reicon-search3"></use></svg><svg><use href="/icons.svg#reicon-bell-filled"></use></svg>',
  );
  const out3 = path.join(tmpDir, 'scanned.svg');
  execFileSync(process.execPath, [binPath, '--scan', scanDir, '--out', out3]);
  const s3 = fs.readFileSync(out3, 'utf-8');
  assert.equal((s3.match(/<symbol /g) || []).length, 2);
  assert.ok(s3.includes('id="reicon-search3"') && s3.includes('id="reicon-bell-filled"'));

  // 4) Unknown icon exits non-zero
  const bad = spawnSync(process.execPath, [binPath, 'definitely-not-a-real-icon', '--out', path.join(tmpDir, 'bad.svg')], {
    encoding: 'utf-8',
  });
  assert.notEqual(bad.status, 0, 'Expected non-zero exit for unknown icon');
  assert.ok(bad.stderr.includes('Unknown icon'));

  // 5) --list outputs all icons
  const listOut = execFileSync(process.execPath, [binPath, '--list'], { encoding: 'utf-8' }).trim().split('\n');
  assert.equal(listOut.length, names.length);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

console.log(`reicon-sprite verification PASSED (${names.length} icons, ${oCount} outline, ${fCount} filled, ${cCount} combined, CLI subset tests OK)`);
