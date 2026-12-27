import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PKG_DIR = path.join(import.meta.dirname, '..');
const SVG_DIR = path.join(PKG_DIR, 'resources', 'svg');
const COMP_DIR = path.join(PKG_DIR, 'resources', 'views', 'components');

// Validate composer.json schema fields
const composer = JSON.parse(fs.readFileSync(path.join(PKG_DIR, 'composer.json'), 'utf-8'));
assert.equal(composer.name, 'reicon/reicon-laravel');
assert.equal(composer.license, 'MIT');
assert.ok(composer.autoload?.['psr-4']?.['Reicon\\Laravel\\']);
assert.ok(composer.extra?.laravel?.providers?.includes('Reicon\\Laravel\\ReiconServiceProvider'));

// Verify PHP source files exist and have balanced braces & valid PHP open tags
for (const rel of ['src/ReiconServiceProvider.php', 'src/View/Components/Icon.php']) {
  const src = fs.readFileSync(path.join(PKG_DIR, rel), 'utf-8');
  assert.ok(src.startsWith('<?php'), `${rel} must start with <?php`);
  assert.equal((src.match(/\{/g) || []).length, (src.match(/\}/g) || []).length, `Unbalanced braces in ${rel}`);
  assert.ok(src.includes('namespace Reicon\\Laravel'), `Missing namespace in ${rel}`);
}

const svgs = fs.readdirSync(SVG_DIR).filter((f) => f.endsWith('.svg'));
const blades = fs.readdirSync(COMP_DIR).filter((f) => f.endsWith('.blade.php'));
assert.ok(svgs.length > 5100, `Expected >5100 SVG files (outline+filled), got ${svgs.length}`);
assert.equal(svgs.length, blades.length, 'SVG and Blade component counts must match');

for (const name of ['home.svg', 'home-filled.svg', 'search3.svg']) {
  assert.ok(fs.existsSync(path.join(SVG_DIR, name)), `Missing ${name}`);
}

for (const file of svgs) {
  const svg = fs.readFileSync(path.join(SVG_DIR, file), 'utf-8');
  assert.ok(svg.startsWith('<svg ') && svg.trimEnd().endsWith('</svg>'), `Malformed SVG wrapper in ${file}`);
  assert.ok(!/fill\s*=\s*["']white["']/i.test(svg), `Raw fill="white" leaked into ${file}`);
  assert.ok(!/<(path|rect|circle|ellipse|line|polygon|polyline|g)[a-zA-Z]+=/.test(svg), `Broken tag in ${file}`);
}

for (const file of blades) {
  const src = fs.readFileSync(path.join(COMP_DIR, file), 'utf-8');
  assert.ok(
    src.startsWith("@props(['size' => 24, 'color' => null])\n<x-reicon name=\"") &&
    src.trimEnd().endsWith('{{ $attributes }} />'),
    `Malformed Blade component ${file}`,
  );
}

console.log(`reicon-laravel verification PASSED (${svgs.length} SVGs, ${blades.length} Blade components, composer.json + PSR-4 checks)`);
