# Using Reicon with Hono

The official Hono JSX package for Reicon. Import handcrafted icons as Hono JSX components with full TypeScript support, tree-shaking, and zero external runtime dependencies. Works seamlessly in Hono SSR (`hono/jsx`) and client DOM (`hono/jsx/dom`).

## What you can accomplish
- Render icons directly inside Hono route handlers (`c.html(...)`) and components
- Customize size, color, weight, stroke width, and SVG attributes via props
- Tree-shake unused icons to keep edge/worker bundles minimal
- Full TypeScript support with autocompletion
- Works across Cloudflare Workers, Bun, Deno, Node.js, and `hono/jsx/dom`
- Apply `class` / `className` and inline styles directly

---

## Installation
```bash
npm install reicon-hono
# or
yarn add reicon-hono
# or
pnpm add reicon-hono
```

---

## Basic Usage
Import icons by their PascalCase name from `reicon-hono` and render them inside any Hono JSX route or component.
```tsx
import { Hono } from 'hono';
import { Home, ShieldCheck, Bell } from 'reicon-hono';

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <div>
      <Home size={24} />
      <ShieldCheck size={24} color="#9B8AFB" />
      <Bell size={24} weight="Filled" />
    </div>
  )
);

export default app;
```

---

## Customizing Icons
Every icon component accepts the following props to customize its appearance. You can also pass any standard SVG attributes.
```tsx
import { Home, Heart, Star } from 'reicon-hono';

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
For edge runtimes or minimal bundle size, import each icon directly from its subpath:
```tsx
import Home from 'reicon-hono/icons/Home';
import ShieldCheck from 'reicon-hono/icons/ShieldCheck';
```
> **Tip:** Direct imports are recommended when bundling for size-sensitive edge workers.

---

## Using with Tailwind CSS
Reicon inherits `currentColor` by default, so Tailwind utility classes work out of the box with both `class` and `className`.
```tsx
import { Home, ShieldCheck } from 'reicon-hono';

<Home class="text-gray-500 hover:text-gray-700 transition-colors" />

<button class="flex items-center gap-2 text-white bg-indigo-600 px-4 py-2 rounded-lg">
  <ShieldCheck size={20} class="text-green-400" />
  <span>Verified</span>
</button>
```
