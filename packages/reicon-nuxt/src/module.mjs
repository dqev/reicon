import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const configKey = 'reicon';

export const meta = {
  name: 'reicon-nuxt',
  configKey,
  compatibility: {
    nuxt: '>=3.0.0',
  },
};

export const defaults = {
  prefix: 'Reicon',
  autoImport: true,
  componentName: 'Reicon',
  defaultSize: 24,
  defaultWeight: 'Outline',
};

function loadIconNames() {
  const candidates = [
    new URL('./icon-names.json', import.meta.url),
    new URL('../dist/icon-names.json', import.meta.url),
  ];

  for (const url of candidates) {
    if (existsSync(url)) {
      return JSON.parse(readFileSync(url, 'utf-8'));
    }
  }

  throw new Error(
    '[reicon-nuxt] Missing icon-names.json. Run "npm run build" in packages/reicon-nuxt first.',
  );
}

function resolveOptions(inlineOptions = {}, nuxt = undefined) {
  return {
    ...defaults,
    ...(nuxt?.options?.[configKey] || {}),
    ...(inlineOptions || {}),
  };
}

export async function setup(options = {}, nuxt = undefined, helpers = {}) {
  const resolved = resolveOptions(options, nuxt);

  let addComponent = helpers?.addComponent;
  let activeNuxt = nuxt;

  if (typeof addComponent !== 'function') {
    let kit;
    try {
      kit = await import('@nuxt/kit');
    } catch {
      throw new Error(
        '[reicon-nuxt] "@nuxt/kit" is required to register Nuxt components. Install "nuxt" (>=3.0.0) or pass { addComponent } in test helpers.',
      );
    }
    addComponent = kit.addComponent;
    if (!activeNuxt && typeof kit.useNuxt === 'function') {
      try {
        activeNuxt = kit.useNuxt();
      } catch {
        // leave activeNuxt undefined when called outside a Nuxt context
      }
    }
  }

  if (typeof addComponent !== 'function') {
    throw new Error('[reicon-nuxt] Resolved addComponent is not a function.');
  }

  // Ensure reicon-vue is transpiled for clean SSR/Vite bundling in Nuxt 3/4.
  if (activeNuxt?.options?.build && Array.isArray(activeNuxt.options.build.transpile)) {
    if (!activeNuxt.options.build.transpile.includes('reicon-vue')) {
      activeNuxt.options.build.transpile.push('reicon-vue');
    }
  }

  // Expose configured defaults via runtimeConfig.public.reicon when available.
  if (activeNuxt?.options) {
    activeNuxt.options.runtimeConfig = activeNuxt.options.runtimeConfig || {};
    activeNuxt.options.runtimeConfig.public = activeNuxt.options.runtimeConfig.public || {};
    activeNuxt.options.runtimeConfig.public.reicon = {
      defaultSize: resolved.defaultSize,
      defaultWeight: resolved.defaultWeight,
      ...(activeNuxt.options.runtimeConfig.public.reicon || {}),
    };
  }

  // 1. Register dynamic <Reicon name="..." /> runtime component globally.
  const componentName = resolved.componentName || defaults.componentName;
  const runtimeComponentPath = fileURLToPath(
    new URL('./runtime/reicon-component.mjs', import.meta.url),
  );

  addComponent({
    name: componentName,
    export: 'Reicon',
    filePath: runtimeComponentPath,
    global: true,
  });

  // 2. Optionally register auto-imported named Vue icon components with prefix.
  if (resolved.autoImport) {
    const prefix = resolved.prefix ?? defaults.prefix;
    const iconNames = loadIconNames();
    const seen = new Set();

    for (const pascalName of Object.values(iconNames)) {
      if (!pascalName || seen.has(pascalName)) continue;
      seen.add(pascalName);

      addComponent({
        name: `${prefix}${pascalName}`,
        export: pascalName,
        filePath: 'reicon-vue',
      });
    }
  }
}

export async function reiconModule(inlineOptions = {}, nuxt = undefined) {
  return setup(inlineOptions, nuxt);
}

reiconModule.meta = meta;
reiconModule.configKey = configKey;
reiconModule.defaults = defaults;
reiconModule.setup = setup;
reiconModule.getMeta = () => Promise.resolve(meta);
reiconModule.getOptions = async (inlineOptions = {}, nuxt = undefined) =>
  resolveOptions(inlineOptions, nuxt);

export default reiconModule;
