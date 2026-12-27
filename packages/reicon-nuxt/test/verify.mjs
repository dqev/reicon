#!/usr/bin/env node
/**
 * verify.mjs – Thorough verification suite for `reicon-nuxt`
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PKG_ROOT = path.join(__dirname, '..');
const DIST = path.join(PKG_ROOT, 'dist');
const VUE_NAMES_PATH = path.join(PKG_ROOT, '..', 'reicon-vue', 'dist', 'icon-names.json');
const DATA_PATH = path.join(PKG_ROOT, '..', '..', 'data', 'icon-data.json');

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  PASS  ${name}`);
}

console.log('Verifying reicon-nuxt …\n');

// ── 1. Required files in dist/ ─────────────────────────────────────────────
await test('dist/ contains all required publishable files', () => {
  const requiredFiles = [
    'package.json',
    'module.mjs',
    'module.d.ts',
    'runtime/reicon-component.mjs',
    'runtime/reicon-component.d.ts',
    'icon-names.json',
    'README.md',
  ];
  for (const rel of requiredFiles) {
    const full = path.join(DIST, rel);
    assert.ok(fs.existsSync(full), `Missing dist file: ${rel}`);
    assert.ok(fs.statSync(full).size > 0, `Empty dist file: ${rel}`);
  }
});

// ── 2. Syntax check all .mjs files via node --check ────────────────────────
await test('All .mjs files pass node --check syntax verification', () => {
  const mjsFiles = [
    path.join(PKG_ROOT, 'src', 'module.mjs'),
    path.join(PKG_ROOT, 'src', 'runtime', 'reicon-component.mjs'),
    path.join(DIST, 'module.mjs'),
    path.join(DIST, 'runtime', 'reicon-component.mjs'),
    path.join(PKG_ROOT, 'test', 'verify.mjs'),
  ];
  for (const file of mjsFiles) {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  }
});

// ── 3. dist/package.json metadata & export targets ─────────────────────────
await test('dist/package.json exports, files, main, module, types point to real files', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(DIST, 'package.json'), 'utf-8'));
  assert.equal(pkg.name, 'reicon-nuxt');
  assert.equal(pkg.version, '1.0.0');
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.dependencies, undefined, 'Should have zero runtime dependencies');
  assert.equal(pkg.peerDependencies['reicon-vue'], '>=1.1.0');
  assert.equal(pkg.peerDependencies.nuxt, '>=3.0.0');

  for (const key of ['main', 'module', 'types']) {
    const target = path.join(DIST, pkg[key]);
    assert.ok(fs.existsSync(target), `package.json ${key} target missing: ${pkg[key]}`);
  }

  for (const [subpath, entry] of Object.entries(pkg.exports)) {
    if (typeof entry === 'string') {
      assert.ok(fs.existsSync(path.join(DIST, entry)), `exports["${subpath}"] missing: ${entry}`);
    } else {
      for (const [cond, target] of Object.entries(entry)) {
        assert.ok(
          fs.existsSync(path.join(DIST, target)),
          `exports["${subpath}"].${cond} missing: ${target}`,
        );
      }
    }
  }

  for (const f of pkg.files) {
    assert.ok(fs.existsSync(path.join(DIST, f)), `files entry missing: ${f}`);
  }
});

// ── 4. icon-names.json matches reicon-vue naming rules, zero duplicates ────
const iconNames = JSON.parse(fs.readFileSync(path.join(DIST, 'icon-names.json'), 'utf-8'));
const iconEntries = Object.entries(iconNames);

await test('icon-names.json matches reicon-vue rules with 2,707+ unique entries', () => {
  assert.ok(iconEntries.length >= 2707, `Expected >= 2707 icons, got ${iconEntries.length}`);

  const pascalLowerSet = new Set();
  for (const [kebab, pascal] of iconEntries) {
    assert.ok(kebab.length > 0, 'Empty kebab key');
    assert.match(pascal, /^[A-Z][A-Za-z0-9]*$/, `Invalid PascalCase name: ${pascal}`);
    assert.ok(
      !pascalLowerSet.has(pascal.toLowerCase()),
      `Duplicate case-insensitive PascalCase name: ${pascal}`,
    );
    pascalLowerSet.add(pascal.toLowerCase());
  }

  // Exact parity check against reicon-vue if built
  if (fs.existsSync(VUE_NAMES_PATH)) {
    const vueNames = JSON.parse(fs.readFileSync(VUE_NAMES_PATH, 'utf-8'));
    assert.equal(
      iconEntries.length,
      Object.keys(vueNames).length,
      'Icon count mismatch with reicon-vue/dist/icon-names.json',
    );
    for (const [kebab, pascal] of iconEntries) {
      assert.equal(
        vueNames[kebab],
        pascal,
        `Mapping mismatch for "${kebab}": got "${pascal}", expected "${vueNames[kebab]}"`,
      );
    }
  } else {
    // Fallback sanity check against data/icon-data.json
    const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
    assert.ok(data, 'data/icon-data.json must be readable');
  }
});

// ── 5. Module shape & setup() with mocked @nuxt/kit addComponent ───────────
const registeredComponents = [];
const mockVueHCalls = [];

const MOCK_KIT_URL = 'data:text/javascript,' + encodeURIComponent(`
  export const __calls = [];
  export function addComponent(opts) { __calls.push(opts); }
  export function useNuxt() { return undefined; }
`);

const MOCK_VUE_URL = 'data:text/javascript,' + encodeURIComponent(`
  export const __hCalls = [];
  export function defineComponent(def) { return def; }
  export function h(comp, props) {
    const vnode = { comp, props };
    __hCalls.push(vnode);
    return vnode;
  }
`);

const MOCK_REICON_VUE_URL = 'data:text/javascript,' + encodeURIComponent(`
  export const createIcon = () => { throw new Error('createIcon must not be resolved as an icon'); };
  export const Home = { __name: 'Home' };
  export const AltArrowDown = { __name: 'AltArrowDown' };
  export const CheckListNotes = { __name: 'CheckListNotes' };
  export const SignalLogo = { __name: 'SignalLogo' };
`);

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === '@nuxt/kit') return { url: MOCK_KIT_URL, shortCircuit: true };
    if (specifier === 'vue') return { url: MOCK_VUE_URL, shortCircuit: true };
    if (specifier === 'reicon-vue') return { url: MOCK_REICON_VUE_URL, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});

try {
  const mod = await import(pathToFileURL(path.join(DIST, 'module.mjs')).href);
  const mockKit = await import('@nuxt/kit');

  await test('Module exports standard Nuxt 3/4 shape & defaults', async () => {
    assert.equal(typeof mod.default, 'function');
    assert.equal(mod.configKey, 'reicon');
    assert.deepEqual(mod.meta, {
      name: 'reicon-nuxt',
      configKey: 'reicon',
      compatibility: { nuxt: '>=3.0.0' },
    });
    assert.deepEqual(mod.defaults, {
      prefix: 'Reicon',
      autoImport: true,
      componentName: 'Reicon',
      defaultSize: 24,
      defaultWeight: 'Outline',
    });
    assert.equal(typeof mod.setup, 'function');
    assert.deepEqual(await mod.default.getMeta(), mod.meta);
  });

  await test('setup() registers dynamic Reicon + all 2,707+ prefixed icon components via mocked @nuxt/kit', async () => {
    mockKit.__calls.length = 0;
    const nuxtMock = {
      options: {
        build: { transpile: [] },
        runtimeConfig: { public: {} },
      },
    };

    await mod.setup({}, nuxtMock);

    assert.equal(
      mockKit.__calls.length,
      iconEntries.length + 1,
      `Expected ${iconEntries.length + 1} addComponent calls, got ${mockKit.__calls.length}`,
    );

    const [dynamicComp, ...iconComps] = mockKit.__calls;
    assert.equal(dynamicComp.name, 'Reicon');
    assert.equal(dynamicComp.export, 'Reicon');
    assert.equal(dynamicComp.global, true);
    assert.equal(dynamicComp.filePath, path.join(DIST, 'runtime', 'reicon-component.mjs'));
    assert.ok(fs.existsSync(dynamicComp.filePath), 'Dynamic component filePath must exist');

    const byName = new Map(iconComps.map((c) => [c.name, c]));
    for (const [, pascal] of iconEntries) {
      const comp = byName.get(`Reicon${pascal}`);
      assert.ok(comp, `Missing auto-imported component Reicon${pascal}`);
      assert.equal(comp.export, pascal);
      assert.equal(comp.filePath, 'reicon-vue');
    }

    // Specific spot checks
    assert.deepEqual(byName.get('ReiconHome'), {
      name: 'ReiconHome',
      export: 'Home',
      filePath: 'reicon-vue',
    });
    assert.deepEqual(byName.get('ReiconCheckListNotes'), {
      name: 'ReiconCheckListNotes',
      export: 'CheckListNotes',
      filePath: 'reicon-vue',
    });

    // SSR transpile & runtimeConfig check
    assert.ok(nuxtMock.options.build.transpile.includes('reicon-vue'));
    assert.deepEqual(nuxtMock.options.runtimeConfig.public.reicon, {
      defaultSize: 24,
      defaultWeight: 'Outline',
    });

    registeredComponents.push(...mockKit.__calls);
  });

  await test('setup() respects custom prefix, componentName, and autoImport: false', async () => {
    mockKit.__calls.length = 0;
    await mod.setup(
      { prefix: 'Ri', componentName: 'RiIcon', autoImport: false, defaultSize: 20, defaultWeight: 'Filled' },
      { options: { build: { transpile: ['reicon-vue'] }, runtimeConfig: { public: {} } } },
    );
    assert.equal(mockKit.__calls.length, 1);
    assert.equal(mockKit.__calls[0].name, 'RiIcon');

    mockKit.__calls.length = 0;
    await mod.setup({ prefix: 'Ri', autoImport: true }, { options: {} });
    assert.equal(mockKit.__calls.length, iconEntries.length + 1);
    assert.ok(mockKit.__calls.some((c) => c.name === 'RiHome' && c.export === 'Home' && c.filePath === 'reicon-vue'));
  });

  // ── 6. Runtime component tests with mocked vue h() ───────────────────────
  const mockVue = await import('vue');
  const mockReiconVue = await import('reicon-vue');
  const { Reicon, resolveIcon, resetReiconWarnings } = await import(
    pathToFileURL(path.join(DIST, 'runtime', 'reicon-component.mjs')).href
  );

  await test('Reicon resolves kebab-case, PascalCase, collision alias, and logo names', () => {
    assert.equal(resolveIcon('home'), mockReiconVue.Home);
    assert.equal(resolveIcon('Home'), mockReiconVue.Home);
    assert.equal(resolveIcon('alt-arrow-down'), mockReiconVue.AltArrowDown);
    assert.equal(resolveIcon('AltArrowDown'), mockReiconVue.AltArrowDown);
    assert.equal(resolveIcon('check-list'), mockReiconVue.CheckListNotes);
    assert.equal(resolveIcon('CheckListNotes'), mockReiconVue.CheckListNotes);
    assert.equal(resolveIcon('signal-logo'), mockReiconVue.SignalLogo);
    assert.equal(resolveIcon('createIcon'), null, 'Must never resolve createIcon');
    assert.equal(resolveIcon('toString'), null, 'Must never resolve prototype keys');
    assert.equal(resolveIcon(''), null);
  });

  await test('Reicon forwards props & attrs via mocked vue h()', () => {
    mockVue.__hCalls.length = 0;
    const render = Reicon.setup(
      {
        name: 'alt-arrow-down',
        size: 32,
        weight: 'Filled',
        color: '#d97757',
        secondaryColor: '#111111',
        strokeWidth: 1.75,
      },
      { attrs: { class: 'custom-cls', 'aria-label': 'Expand' } },
    );
    const vnode = render();
    assert.equal(vnode.comp, mockReiconVue.AltArrowDown);
    assert.deepEqual(vnode.props, {
      class: 'custom-cls',
      'aria-label': 'Expand',
      size: 32,
      weight: 'Filled',
      color: '#d97757',
      secondaryColor: '#111111',
      strokeWidth: 1.75,
    });
    assert.equal(mockVue.__hCalls.length, 1);
    mockVueHCalls.push(...mockVue.__hCalls);
  });

  await test('Reicon uses default size/weight and omits undefined optional props', () => {
    mockVue.__hCalls.length = 0;
    const render = Reicon.setup({ name: 'Home' }, { attrs: {} });
    const vnode = render();
    assert.equal(vnode.comp, mockReiconVue.Home);
    assert.deepEqual(vnode.props, { size: 24, weight: 'Outline' });
  });

  await test('Reicon warns once in dev for unknown icon and returns null without throwing', () => {
    resetReiconWarnings();
    const warnings = [];
    const origWarn = console.warn;
    console.warn = (...args) => warnings.push(args.join(' '));
    try {
      const render = Reicon.setup({ name: 'totally-missing-icon' }, { attrs: {} });
      assert.equal(render(), null);
      assert.equal(render(), null);
      assert.equal(warnings.length, 1, 'Expected exactly one dev warning for repeated unknown name');
      assert.match(warnings[0], /totally-missing-icon/);

      // A different unknown icon warns once as well
      const render2 = Reicon.setup({ name: 'another-missing-icon' }, { attrs: {} });
      assert.equal(render2(), null);
      assert.equal(warnings.length, 2);
    } finally {
      console.warn = origWarn;
    }
  });
} finally {
  hooks.deregister();
}

console.log(`\nAll ${passed} checks passed! (${iconEntries.length} icons verified, ${registeredComponents.length} Nuxt components registered, ${mockVueHCalls.length} mocked render check(s))`);
