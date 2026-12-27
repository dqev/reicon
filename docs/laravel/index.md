# Using Reicon with Laravel Blade

The official Laravel Blade component package for Reicon (`reicon/reicon-laravel`). Render 2,707+ handcrafted Outline and Filled SVG icons with dynamic `<x-reicon>` or shorthand `<x-reicon::name>` Blade components.

Supports PHP 8.1+ and Laravel 10, 11, and 12.

## What you can accomplish
- Render icons with the dynamic `<x-reicon name="..." />` component or anonymous `<x-reicon::home />` shorthand
- Switch between `Outline` and `Filled` weights with zero build step
- Pass `size`, `color`, `class`, and any standard HTML/SVG attributes
- Automatic service provider registration via Laravel package auto-discovery
- Optionally publish all raw SVGs to `public/vendor/reicon`

---

## Installation
```bash
composer require reicon/reicon-laravel
```

Laravel auto-discovery registers `Reicon\Laravel\ReiconServiceProvider` automatically. No manual config is required.

---

## Basic Usage
Use either the dynamic component or the anonymous shorthand components for any icon name:

```blade
{{-- Dynamic component --}}
<x-reicon name="home" size="24" />
<x-reicon name="heart" weight="Filled" color="#9B8AFB" class="inline-block" />

{{-- Anonymous shorthand components --}}
<x-reicon::home size="20" class="text-zinc-500" />
<x-reicon::heart-filled size="20" class="text-pink-500" />
```

---

## Props & Attributes

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `name` | `string` | (required on `<x-reicon>`) | Kebab-case icon name (e.g. `home`, `shield-check`) |
| `weight` | `string` | `'Outline'` | `'Outline'` or `'Filled'` (case-insensitive) |
| `size` | `int\|string` | `24` | Sets both `width` and `height` attributes |
| `color` | `?string` | `null` | Prepends `color:<value>;` to the inline `style` attribute |

Any extra attributes (such as `class`, `style`, `id`, `data-*`, or `aria-*`) are merged onto the rendered `<svg>` tag. By default, icons include `class="reicon"`, `viewBox="0 0 24 24"`, `fill="none"`, and `aria-hidden="true"`.

```blade
<x-reicon name="shield-check" size="32" class="text-emerald-500" />
<x-reicon name="bell" weight="Filled" :size="20" color="#9B8AFB" />
```

---

## Styling with Tailwind CSS
Because Reicon inherits `currentColor`, Tailwind text color and sizing classes work directly:

```blade
<button type="button" class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
    <x-reicon::shield-check size="18" class="text-emerald-300" />
    <span>Verified</span>
</button>
```

---

## Publishing Raw SVGs (Optional)
If you want direct access to the SVG files under `public/vendor/reicon`:

```bash
php artisan vendor:publish --tag=reicon-svg
```
