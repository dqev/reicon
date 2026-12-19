# Using Reicon with Preact

The official Preact package for Reicon. Import handcrafted icons as lightweight Preact components with `forwardRef`, full TypeScript support, and tree-shaking.

## What you can accomplish
- Import icons as lightweight Preact components (`preact >= 10`)
- Customize size, color, weight, stroke width, and SVG attributes via props
- Forward `ref` directly to the underlying `<svg>` element
- Tree-shake unused icons to keep bundle sizes tiny
- Full TypeScript support with `JSX.SVGAttributes<SVGSVGElement>`
- Apply `class` / `className` and inline styles directly

---

## Installation
```bash
npm install reicon-preact
# or
yarn add reicon-preact
# or
pnpm add reicon-preact
```

---

## Basic Usage
Import icons by their PascalCase name from `reicon-preact` inside any Preact component.
```tsx
import { Home, ShieldCheck, Bell } from 'reicon-preact';

export function App() {
  return (
    <div>
      <Home size={24} />
      <ShieldCheck size={24} color="#9B8AFB" />
      <Bell size={24} weight="Filled" />
    </div>
  );
}
```

---

## Customizing Icons
Every icon component accepts the following props to customize its appearance. You can also pass any standard SVG attributes.
```tsx
import { Home, Heart, Star } from 'reicon-preact';

// Size
<Home size={16} />
<Home size={24} />
<Home size={32} />

// Color
<Heart color="#ef4444" />
<Heart color="rgb(99, 102, 241)" />

// Weight
<Star />                       // Outline (default)
<Star weight="Filled" />       // Filled

// Stroke Width
<Home strokeWidth={2} />

// Class
<Home class="my-icon" />
```

---

## Direct Import for Smaller Bundles
For the smallest production bundle, import each icon directly from its subpath:
```tsx
import Home from 'reicon-preact/icons/Home';
import ShieldCheck from 'reicon-preact/icons/ShieldCheck';
```
> **Tip:** Direct imports are recommended when bundle budget is critical.

---

## Using with Tailwind CSS
Reicon inherits `currentColor` by default, so Tailwind utility classes work out of the box with both `class` and `className`.
```tsx
import { Home, ShieldCheck } from 'reicon-preact';

<Home class="text-gray-500 hover:text-gray-700 transition-colors" />

<button class="flex items-center gap-2 text-white bg-indigo-600 px-4 py-2 rounded-lg">
  <ShieldCheck size={20} class="text-green-400" />
  <span>Verified</span>
</button>
```
