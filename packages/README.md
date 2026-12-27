<p align="center">
  <a href="https://reicon.dev">
    <img src="../public/readme-banner.png" alt="Reicon – Free Open-Source Icon Library" width="100%" />
  </a>
</p>

# 📦 Framework Packages

This directory contains individual npm libraries and integration extension packages maintained inside the Reicon monorepo.

## 🗂️ Packages List

| Package | Framework / Runtime | Output | Build Script Command |
| :--- | :--- | :--- | :--- |
| [`reicon`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon) | Vanilla JS & CDN Web Component | `dist/` | `npm run build:js` |
| [`reicon-file`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-file) | File Icons (Vanilla JS & CDN Web Component) | `dist/` | `npm run build:file` |
| [`reicon-react`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-react) | React / JSX Component Wrapper | `dist/` | `npm run build:react` |
| [`reicon-react-native`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-react-native) | React Native Component Wrapper | `dist/` | `npm run build:react-native` |
| [`reicon-angular`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-angular) | Angular 20+ Standalone Component Wrapper | `dist/` | `npm run build:angular` |
| [`reicon-vue`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-vue) | Vue 3 Component Wrapper | `dist/` | `npm run build:vue` |
| [`reicon-nuxt`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-nuxt) | Nuxt 3/4 Module (`reicon-vue`) | `dist/` | `npm run build:nuxt` |
| [`reicon-svelte`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-svelte) | Svelte Component Wrapper | `dist/` | `npm run build:svelte` |
| [`reicon-astro`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-astro) | Astro Component Wrapper | `dist/` | `npm run build:astro` |
| [`reicon-hono`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-hono) | Hono JSX Component Wrapper | `dist/` | `npm run build:hono` |
| [`reicon-solid`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-solid) | SolidJS Component Wrapper | `dist/` | `npm run build:solid` |
| [`reicon-preact`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-preact) | Preact Component Wrapper | `dist/` | `npm run build:preact` |
| [`reicon-qwik`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-qwik) | Qwik Component Wrapper | `dist/` | `npm run build:qwik` |
| [`reicon-sprite`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-sprite) | SVG Sprite Sheets & CSS Helper | `dist/` | `npm run build:sprite` |
| [`reicon-swift`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-swift) | Swift & SwiftUI Package (SwiftPM) | `Sources/Reicon/` | `npm run build:swift` |
| [`reicon-laravel`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-laravel) | Laravel Blade Components (Composer) | `resources/` | `npm run build:laravel` |
| [`reicon-rails`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-rails) | Ruby on Rails Helper (RubyGems) | `lib/reicon/rails/svg/` | `npm run build:rails` |
| [`reicon-blazor`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-blazor) | Blazor Razor Components (`Reicon.Blazor`, NuGet) | `Generated/` | `npm run build:blazor` |
| [`reicon-codemod`](file:///Users/devchauhan/Documents/Projects/reicon/packages/reicon-codemod) | Migration Codemod CLI (`lucide`/`heroicons`/`feather` -> `reicon-react`) | `dist/` | `npm run build:codemod` |
| [`reicon-figma`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-figma) | Figma Plugin Web UI | `Reicon/ui.html` | `npm run build:figma` |
| [`reicon-vscode`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-vscode) | VS Code Intellisense Extension | `dist/ui.html` | `npm run build:vscode` |
| [`reicon-mcp`](file:///Users/devchauhan/Documents/Website/reicon/packages/reicon-mcp) | MCP Server & CLI for Agents | `dist/` | `npm run build:mcp` |

## ⚙️ How Packaging Works

Downstream packages are generated programmatically using Node.js scripts. 

* The build scripts take `data/icon-data.json` as input.
* They parse raw SVGs, strip header boilerplate, normalize colors (`fill="white"` → `fill="currentColor"`), and wrap them in template wrappers specific to each framework.
* They output direct ES module definitions, types declarations (`.d.ts`), and bundle index wrappers.

## 🔄 Building Everything

To build or refresh all packages at once, run this command from the root directory:
```bash
npm run build:packages
```

## 🧭 Managing Standalone Repos & Contributing

For full maintainer, contributor, and AI agent workflows - including syncing standalone repos (`reicon-swift`, `reicon-laravel`, `reicon-rails`, `Reicon.Blazor`) and regenerating everything after adding new icons - see [docs/managing-packages.md](../docs/managing-packages.md).

For adding a brand-new package to the website, docs, SEO, and LLMs, see [docs/adding-a-package.md](../docs/adding-a-package.md).
