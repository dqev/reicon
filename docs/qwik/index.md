# Using Reicon with Qwik

The official Qwik package for Reicon. Import 2,707+ handcrafted icons as lightweight Qwik components with full TypeScript support, tree-shaking, and zero external runtime dependencies.

## What you can accomplish
- Render icons directly inside Qwik `component$` definitions
- Customize size, color, secondaryColor, weight, strokeWidth, and SVG attributes via props
- Tree-shake unused icons for instant resumable loads
- Full TypeScript support with `QwikIntrinsicElements['svg']`
- Supports both `class` and `className` aliases
- Works with Tailwind CSS and standard inline styles

---

## Installation
```bash
npm install reicon-qwik
# or
yarn add reicon-qwik
# or
pnpm add reicon-qwik
# or
bun add reicon-qwik
```

Requires `@builder.io/qwik >= 1.0.0`.

---

## Basic Usage
Import icons by their PascalCase name from `reicon-qwik` and render them inside any Qwik component.
```tsx
import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex items-center gap-3">
    <Home size={24} color="#9B8AFB" />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} class="text-pink-500" />
  </div>
));
```

---

## Customizing Icons
Every icon component accepts the following props to customize its appearance. You can also pass any standard SVG attributes.
```tsx
import { Home, Heart, Star } from 'reicon-qwik';

// Size
<Home size={16} />
<Home size={24} />
<Home size={32} />

// Color
<Heart color="#ef4444" />
<Heart color="rgb(99, 102, 241)" />

// Weight & Stroke Width
<Star />                     // Outline (default)
<Star weight="Filled" />     // Filled
<Home strokeWidth={2} />

// Class
<Home class="text-blue-500 hover:text-blue-600" />
```

---

## Direct Import for Smaller Bundles
For the smallest production bundle, import individual icons directly from their subpath:
```tsx
import Home from 'reicon-qwik/icons/Home';
import ShieldCheck from 'reicon-qwik/icons/ShieldCheck';
```

---

## Using with Tailwind CSS
Reicon inherits `currentColor` by default, so Tailwind utility classes work out of the box with both `class` and `className`.
```tsx
import { Home, ShieldCheck, Heart } from 'reicon-qwik';

<div class="flex items-center gap-4 text-gray-700 dark:text-gray-200">
  <Home class="w-6 h-6 hover:text-indigo-500 transition-colors" />
  <ShieldCheck class="w-6 h-6 text-green-500" />
  <Heart class="w-6 h-6 text-rose-500" />
</div>
```
