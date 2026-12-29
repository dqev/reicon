#!/usr/bin/env node
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const BIN = resolve(__dirname, '..', 'dist', 'bin', 'run.cjs');

if (!existsSync(BIN)) {
  console.error('dist/bin/run.cjs not found. Run `npm run build:mcp` first.');
  process.exit(1);
}

function createMcpClient() {
  const child = spawn('node', [BIN], { stdio: ['pipe', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.on('data', (d) => { stderr += d.toString(); });

  let buf = '';
  const pending = new Map();
  let nextId = 1;

  child.stdout.on('data', (chunk) => {
    buf += chunk.toString();
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id && pending.has(msg.id)) {
        const { resolve: done, t0 } = pending.get(msg.id);
        pending.delete(msg.id);
        done({ msg, ms: performance.now() - t0 });
      }
    }
  });

  const rpc = (method, params) => new Promise((done, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`RPC timeout for ${method}. stderr: ${stderr}`));
    }, 10000);
    pending.set(id, {
      t0: performance.now(),
      resolve: (res) => { clearTimeout(timer); done(res); },
    });
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });

  const notify = (method, params) => {
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method, ...(params ? { params } : {}) }) + '\n');
  };

  const callTool = async (name, args = {}) => {
    const res = await rpc('tools/call', { name, arguments: args });
    assert.ok(!res.msg.error, `${name} RPC error: ${JSON.stringify(res.msg.error)}`);
    const text = res.msg.result.content[0].text;
    return { data: JSON.parse(text), ms: res.ms };
  };

  return { rpc, notify, callTool, close: () => child.kill(), getStderr: () => stderr };
}

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

function makeFixture(root, name, files) {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  for (const [rel, content] of Object.entries(files)) {
    const target = join(dir, rel);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content, 'utf-8');
  }
  return dir;
}

const SEARCH_CASES = [
  { query: 'padlock', expectInTop: 1, names: ['lock'] },
  { query: 'dashboard', expectInTop: 1, names: ['layout'] },
  { query: 'dashbaord', expectInTop: 1, names: ['layout'] },
  { query: 'setting', expectInTop: 2, names: ['setting', 'settings'] },
  { query: 'suers', expectInTop: 1, names: ['users'] },
  { query: 'seacrh', expectInTop: 1, names: ['search'] },
  { query: 'delete', expectInTop: 1, names: ['trash'] },
  { query: 'edit', expectInTop: 1, names: ['edit'] },
  { query: 'save', expectInTop: 1, names: ['save'] },
  { query: 'settings', expectInTop: 1, names: ['settings'] },
  { query: 'spinner', expectInTop: 1, names: ['loader'] },
  { query: 'credit card', expectInTop: 1, names: ['credit-card'] },
  { query: 'calandar', expectInTop: 1, names: ['calendar'] },
  { query: 'shpping cart', expectInTop: 1, names: ['cart'] },
  { query: 'inbox', expectInTop: 1, names: ['inbox'] },
  { query: 'billing', expectInTop: 3, names: ['bill', 'invoice', 'receipt'] },
  { query: 'external link', expectInTop: 3, names: ['arrow-up-right'] },
  { query: 'add home icon', expectInTop: 3, names: ['home-add'] },
];

const FRAMEWORK_FIXTURES = [
  { name: 'react', expected: 'react', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' } }) } },
  { name: 'nextjs-installed', expected: 'react', installed: true, files: { 'package.json': JSON.stringify({ dependencies: { next: '^15.0.0', react: '^19.0.0', 'reicon-react': '^1.2.7' } }) } },
  { name: 'react-native', expected: 'react-native', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { react: '^19.0.0', 'react-native': '^0.76.0' } }) } },
  { name: 'vue', expected: 'vue', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { vue: '^3.5.0' } }) } },
  { name: 'nuxt', expected: 'nuxt', installed: true, files: { 'package.json': JSON.stringify({ dependencies: { nuxt: '^3.14.0', vue: '^3.5.0', 'reicon-nuxt': '^1.0.0' } }) } },
  { name: 'svelte', expected: 'svelte', installed: false, files: { 'package.json': JSON.stringify({ devDependencies: { svelte: '^5.0.0' } }) } },
  { name: 'angular', expected: 'angular', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { '@angular/core': '^20.0.0' } }) } },
  { name: 'astro', expected: 'astro', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { astro: '^5.0.0' } }) } },
  { name: 'hono', expected: 'hono', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { hono: '^4.0.0' } }) } },
  { name: 'solid', expected: 'solid', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { 'solid-js': '^1.9.0' } }) } },
  { name: 'preact', expected: 'preact', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { preact: '^10.0.0' } }) } },
  { name: 'qwik', expected: 'qwik', installed: false, files: { 'package.json': JSON.stringify({ dependencies: { '@builder.io/qwik': '^1.0.0' } }) } },
  { name: 'laravel', expected: 'laravel', installed: false, files: { 'composer.json': JSON.stringify({ require: { 'laravel/framework': '^11.0' } }) } },
  { name: 'rails', expected: 'rails', installed: false, files: { Gemfile: 'gem "rails", "~> 7.2"\n' } },
  { name: 'blazor', expected: 'blazor', installed: true, files: { 'App.csproj': '<Project Sdk="Microsoft.NET.Sdk.BlazorWebAssembly"><ItemGroup><PackageReference Include="Reicon.Blazor" Version="1.0.0" /></ItemGroup></Project>' } },
  { name: 'flutter', expected: 'flutter', installed: false, files: { 'pubspec.yaml': 'name: demo\ndependencies:\n  flutter:\n    sdk: flutter\n' } },
  { name: 'swift', expected: 'swift', installed: false, files: { 'Package.swift': '// swift-tools-version: 5.9\nimport PackageDescription\n' } },
  { name: 'compose', expected: 'compose', installed: false, files: { 'app/build.gradle.kts': 'android { buildFeatures { compose = true } }\n' } },
  { name: 'html', expected: 'html', installed: false, files: { 'index.html': '<!doctype html><html></html>' } },
];

const tempRoot = mkdtempSync(join(tmpdir(), 'reicon-mcp-bench-'));
const client = createMcpClient();
let failures = 0;

function check(label, fn) {
  try {
    fn();
  } catch (err) {
    failures++;
    console.error(`  FAIL  ${label}: ${err.message}`);
  }
}

try {
  // 1. Handshake & tool discovery
  const init = await client.rpc('initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'reicon-benchmark', version: '1.0.0' },
  });
  client.notify('notifications/initialized');
  const list = await client.rpc('tools/list', {});
  const toolNames = list.msg.result.tools.map((t) => t.name);

  console.log('\n=== Reicon MCP Benchmark ===');
  console.log(`Server: ${init.msg.result.serverInfo.name}@${init.msg.result.serverInfo.version}`);
  console.log(`Tools:  ${toolNames.join(', ')}`);
  console.log(`Cold init: ${init.ms.toFixed(1)}ms | tools/list: ${list.ms.toFixed(1)}ms`);

  for (const expected of ['search_icons', 'view_icon', 'apply_icon', 'detect_framework', 'list_categories']) {
    check(`tool ${expected} registered`, () => assert.ok(toolNames.includes(expected)));
  }

  // 2. Search accuracy & latency
  console.log('\n--- Search Accuracy & Latency ---');
  const warmTimes = [];
  let coldSearchMs = 0;

  for (let i = 0; i < SEARCH_CASES.length; i++) {
    const tc = SEARCH_CASES[i];
    const { data, ms } = await client.callTool('search_icons', { query: tc.query, limit: 5 });
    if (i === 0) coldSearchMs = ms;
    else warmTimes.push(ms);

    const topNames = (data.results || []).slice(0, tc.expectInTop).map((r) => r.name);
    const matched = tc.names.some((n) => topNames.includes(n));
    check(`search "${tc.query}" (top ${tc.expectInTop})`, () => {
      assert.ok(matched, `expected one of [${tc.names.join(', ')}] in top ${tc.expectInTop}, got [${topNames.join(', ')}]`);
      assert.ok(data.results[0].pascal, 'search result missing pascal component name');
    });
    console.log(`  ${matched ? 'PASS' : 'FAIL'}  ${ms.toFixed(1).padStart(6)}ms  "${tc.query}" -> ${topNames.join(', ')}`);
  }

  const sentence = await client.callTool('search_icons', { query: 'what icon should I use for trash?' });
  check('sentence query rejected with hint', () => assert.ok(sentence.data.error));

  const avg = warmTimes.reduce((a, b) => a + b, 0) / warmTimes.length;
  console.log(`\nLatency: cold search ${coldSearchMs.toFixed(1)}ms | warm avg ${avg.toFixed(1)}ms | p50 ${percentile(warmTimes, 50).toFixed(1)}ms | p95 ${percentile(warmTimes, 95).toFixed(1)}ms`);

  // 3. Auto framework detection + apply_icon auto mode
  console.log('\n--- Auto Framework Detection & Codegen ---');
  const detectTimes = [];
  const applyTimes = [];

  for (const fx of FRAMEWORK_FIXTURES) {
    const dir = makeFixture(tempRoot, fx.name, fx.files);
    const det = await client.callTool('detect_framework', { projectDir: dir });
    detectTimes.push(det.ms);

    check(`detect ${fx.name}`, () => {
      assert.equal(det.data.framework, fx.expected);
      assert.equal(det.data.installed, fx.installed);
    });

    const applied = await client.callTool('apply_icon', {
      name: 'Trash',
      framework: 'auto',
      projectDir: dir,
      size: 20,
    });
    applyTimes.push(applied.ms);

    check(`apply auto ${fx.name}`, () => {
      assert.equal(applied.data.meta.framework, fx.expected);
      assert.equal(applied.data.meta.detected, true);
      assert.equal(applied.data.meta.installed, fx.installed);
      assert.ok(applied.data.docsSnippet && applied.data.docsSnippet.length > 0);
      assert.ok(applied.data.meta.installCommand);
    });

    console.log(`  PASS  ${det.ms.toFixed(1).padStart(4)}ms  ${fx.name.padEnd(18)} -> ${det.data.framework.padEnd(12)} (${det.data.packageName}, installed=${det.data.installed})`);
  }

  // 4. PascalCase view_icon check
  const viewed = await client.callTool('view_icon', { name: 'Inbox' });
  check('view_icon accepts PascalCase + default weight', () => {
    assert.equal(viewed.data.name, 'inbox');
    assert.equal(viewed.data.weight, 'Outline');
    assert.ok(viewed.data.svg.startsWith('<svg'));
  });

  const detAvg = detectTimes.reduce((a, b) => a + b, 0) / detectTimes.length;
  const appAvg = applyTimes.reduce((a, b) => a + b, 0) / applyTimes.length;
  console.log(`\nDetect avg: ${detAvg.toFixed(2)}ms | Apply(auto) avg: ${appAvg.toFixed(2)}ms | View: ${viewed.ms.toFixed(2)}ms`);

  if (failures > 0) {
    console.error(`\nFAILED: ${failures} assertion(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log(`\nALL CHECKS PASSED (${SEARCH_CASES.length + 1} search, ${FRAMEWORK_FIXTURES.length} detect + apply auto, view_icon).`);
  }
} finally {
  client.close();
  rmSync(tempRoot, { recursive: true, force: true });
}
