# Using Reicon with SolidJS

The official SolidJS package for Reicon. Import handcrafted icons as fine-grained reactive Solid components with full TypeScript support, tree-shaking, and SSR compatibility (SolidStart & `renderToString`).

## What you can accomplish
- Render icons as lightweight SolidJS SVG components with reactive props
- Customize size, color, weight, stroke width, and SVG attributes via props
- Tree-shake unused icons to keep bundle sizes small
- Full TypeScript support with `JSX.SvgSVGAttributes<SVGSVGElement>`
- Compatible with Vite, SolidStart, client rendering, and SSR
- Apply `class` / `className` and inline styles directly

---

## Installation
```bash
npm install reicon-solid
# or
yarn add reicon-solid
# or
pnpm add reicon-solid
```

---

## Basic Usage
Import icons by their PascalCase name from `reicon-solid` and use them in your Solid components.
```tsx
import { Home, ShieldCheck, Bell } from 'reicon-solid';

export default function App() {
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
Every icon component accepts the following props to customize its appearance. Signals passed to props (`size`, `color`, `weight`, `strokeWidth`) update reactively.
```tsx
import { Home, Heart, Star } from 'reicon-solid';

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
import Home from 'reicon-solid/icons/Home';
import ShieldCheck from 'reicon-solid/icons/ShieldCheck';
```
> **Tip:** Direct imports are recommended for large applications where tree-shaking matters.

---

## Using with Tailwind CSS
Reicon inherits `currentColor` by default, so Tailwind utility classes work out of the box.
```tsx
import { Home, ShieldCheck } from 'reicon-solid';

<Home class="text-gray-500 hover:text-gray-700 transition-colors" />

<button class="flex items-center gap-2 text-white bg-indigo-600 px-4 py-2 rounded-lg">
  <ShieldCheck size={20} class="text-green-400" />
  <span>Verified</span>
</button>
```
