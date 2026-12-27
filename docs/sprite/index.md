# Using Reicon with SVG Sprites

The official Reicon SVG sprite sheets package (`reicon-sprite`). Ship 2,707+ handcrafted Outline and Filled icons as standard `<symbol>` sprite sheets with a tiny CSS helper - ideal for plain HTML, HTMX, Rails, Django, Laravel, Go templates, and any server-rendered stack.

## What you can accomplish
- Reference any of 2,707+ icons via standard `<svg><use href="..."></use></svg>`
- Use the combined `reicon.svg` sheet or smaller single-weight `outline.svg` / `filled.svg` sheets
- Style size and color cleanly with `reicon.css` utility classes and `currentColor`
- Load icon metadata and types from `icon-names.json` and `index.d.ts` (`ReiconName`)
- Zero JavaScript runtime required

---

## Installation
```bash
npm install reicon-sprite
# or
yarn add reicon-sprite
# or
pnpm add reicon-sprite
# or
bun add reicon-sprite
```

Copy the sprite file you need (for example `reicon.svg`, `outline.svg`, or `filled.svg`) and `reicon.css` into your public assets directory.

---

## Included Files

| File | Description |
|------|-------------|
| `reicon.svg` | Combined sprite sheet with all Outline and Filled icons |
| `outline.svg` | Outline-only sprite sheet for smaller bundles |
| `filled.svg` | Filled-only sprite sheet for smaller bundles |
| `reicon.css` | Helper CSS classes (`.reicon`, `.reicon-sm`, `.reicon-md`, `.reicon-lg`, `.reicon-xl`) |
| `icon-names.json` | JSON array of all 2,707 kebab-case icon names |
| `index.d.ts` | TypeScript union type `ReiconName` for autocomplete and validation |

---

## Basic Usage
Symbol IDs follow the pattern `reicon-<name>` for Outline and `reicon-<name>-filled` for Filled.

```html
<link rel="stylesheet" href="node_modules/reicon-sprite/reicon.css" />

<!-- Outline (default) -->
<svg class="reicon" aria-hidden="true">
  <use href="/reicon.svg#reicon-home"></use>
</svg>

<!-- Filled -->
<svg class="reicon reicon-lg" style="color: #9B8AFB" aria-hidden="true">
  <use href="/reicon.svg#reicon-heart-filled"></use>
</svg>
```

---

## Sizing & Styling with `reicon.css`
`reicon.css` sets `display: inline-block`, `vertical-align: middle`, `fill: none`, `color: currentColor`, and `flex-shrink: 0` with built-in size modifiers:

| Class | Size |
|-------|------|
| `.reicon` | `1.5rem` (24px default) |
| `.reicon-sm` | `1rem` (16px) |
| `.reicon-md` | `1.25rem` (20px) |
| `.reicon-lg` | `1.5rem` (24px) |
| `.reicon-xl` | `2rem` (32px) |

```html
<svg class="reicon reicon-sm" aria-hidden="true">
  <use href="/reicon.svg#reicon-star"></use>
</svg>

<svg class="reicon reicon-xl text-indigo-400" aria-hidden="true">
  <use href="/reicon.svg#reicon-shield-check"></use>
</svg>
```

---

## Tiny Subset CLI (Recommended for Production)
Generate a tiny sprite containing only the icons your project actually uses (often 2-5 KB instead of the full sheet):

```bash
# Pick specific icons
npx reicon-sprite home heart search3 --out public/icons.svg

# Include filled or both weights
npx reicon-sprite home heart --weight filled --out public/icons.svg
npx reicon-sprite home heart --weight both --out public/icons.svg

# Auto-scan your templates/source for #reicon-* references
npx reicon-sprite --scan src/ --out public/icons.svg

# List all available icon names
npx reicon-sprite --list
```

---

## Single-Weight Sprites
If your app only uses one icon weight, serve `outline.svg` or `filled.svg` instead of the combined `reicon.svg` to reduce transfer size by roughly half.

```html
<!-- Outline only -->
<svg class="reicon" aria-hidden="true">
  <use href="/outline.svg#reicon-bell"></use>
</svg>

<!-- Filled only -->
<svg class="reicon" aria-hidden="true">
  <use href="/filled.svg#reicon-bell-filled"></use>
</svg>
```

---

## TypeScript Autocomplete
Import the `ReiconName` type to keep icon helper functions type-safe:

```ts
import type { ReiconName } from 'reicon-sprite';

export function iconHref(name: ReiconName, filled = false) {
  return `/reicon.svg#reicon-${name}${filled ? '-filled' : ''}`;
}
```
