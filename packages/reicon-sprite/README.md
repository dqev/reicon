<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Sprite" width="200" />

### Official Reicon SVG Sprite Sheets - 2707+ Outline & Filled icons

</div>

## Installation

```bash
npm install reicon-sprite
```

## Usage (HTML, HTMX, Rails, Django, Laravel)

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

Also ships standalone `outline.svg` and `filled.svg` sheets for smaller single-weight bundles.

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

## License

MIT License - free for commercial and personal use.
