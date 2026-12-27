# Reicon Nuxt

Official **Nuxt 3 / Nuxt 4** module for [Reicon](https://reicon.dev) — wrapping [`reicon-vue`](https://npmjs.com/package/reicon-vue) with zero extra runtime bloat, auto-imported prefixed icon components, and a dynamic `<Reicon />` component.

## Features

- **2707+ icons** across **Outline** and **Filled** weights (matching `reicon-vue` 100%)
- **Auto-imported named components** with configurable prefix (e.g. `<ReiconHome />`, `<ReiconAltArrowDown />`)
- **Dynamic `<Reicon />` component** supporting kebab-case and PascalCase names
- **Zero extra runtime dependencies** — only peer dependencies on `nuxt >= 3.0.0` and `reicon-vue >= 1.1.0`
- **SSR-ready** — automatically adds `reicon-vue` to `build.transpile`
- **Full TypeScript declarations** included

## Install

```bash
npm install reicon-nuxt reicon-vue
# or
pnpm add reicon-nuxt reicon-vue
# or
bun add reicon-nuxt reicon-vue
```

## Setup

Add `reicon-nuxt` to your `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['reicon-nuxt'],
  reicon: {
    prefix: 'Reicon',
    autoImport: true,
    componentName: 'Reicon',
    defaultSize: 24,
    defaultWeight: 'Outline',
  },
});
```

## Usage

### Auto-imported icon components (recommended for tree-shaking)

```vue
<template>
  <div>
    <ReiconHome />
    <ReiconShieldCheck :size="32" color="#d97757" />
    <ReiconAltArrowDown weight="Filled" />
  </div>
</template>
```

### Dynamic `<Reicon />` component

```vue
<template>
  <div>
    <Reicon name="home" :size="24" weight="Outline" color="currentColor" />
    <Reicon name="alt-arrow-down" weight="Filled" :size="20" />
    <Reicon name="ShieldCheck" :stroke-width="1.5" />
  </div>
</template>
```

If an unknown icon name is passed, `<Reicon />` logs a single warning in development and renders nothing instead of throwing.

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `prefix` | `string` | `'Reicon'` | Prefix for auto-imported named icon components |
| `autoImport` | `boolean` | `true` | Register all 2707+ named icon components from `reicon-vue` |
| `componentName` | `string` | `'Reicon'` | Name of the global dynamic icon component |
| `defaultSize` | `number \| string` | `24` | Default size exposed in `runtimeConfig.public.reicon` |
| `defaultWeight` | `'Outline' \| 'Filled'` | `'Outline'` | Default weight exposed in `runtimeConfig.public.reicon` |

## Dynamic Component Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | required | Icon name in kebab-case or PascalCase |
| `size` | `number \| string` | `24` | Icon width & height |
| `weight` | `'Outline' \| 'Filled'` | `'Outline'` | Icon style variant |
| `color` | `string` | – | Primary stroke/fill color |
| `secondaryColor` | `string` | – | Optional secondary icon color |
| `strokeWidth` | `number \| string` | – | Override stroke width |

All standard SVG attributes (`class`, `style`, `aria-*`, `@click`, etc.) are forwarded.

## License

MIT © [Dev Chauhan](https://devc.in)
