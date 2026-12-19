<div align="center">

<br/>
<br/>

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Preact" width="200" />

<br/>

### Official Reicon package for Preact – open-source icon library for designers & developers

[![npm](https://img.shields.io/npm/v/reicon-preact?style=flat-square&label=reicon-preact&color=9B8AFB)](https://www.npmjs.com/package/reicon-preact)
[![Docs](https://img.shields.io/badge/Docs-reicon.dev-9B8AFB?style=flat-square)](https://reicon.dev/docs/preact)
[![License](https://img.shields.io/badge/License-MIT-9B8AFB?style=flat-square)](https://github.com/dqev/reicon/blob/main/LICENSE)

</div>

<br/>

## Installation

```bash
npm install reicon-preact
# or
pnpm add reicon-preact
# or
yarn add reicon-preact
```

## Quick Start

```tsx
import { Home, Search3, HandHeart } from 'reicon-preact';

export default function App() {
  return (
    <div>
      <Home size={24} color="#9B8AFB" />
      <Search3 size={20} weight="Filled" />
      <HandHeart size={24} class="text-purple-500" />
    </div>
  );
}
```

## Component Props

| Prop | Type | Default | Description |
| ---- | ---- | ------- | ----------- |
| `size` | `number \| string` | `24` | Icon width and height in pixels. |
| `weight` | `'Outline' \| 'Filled'` | `'Outline'` | Visual weight style. |
| `color` | `string` | `'currentColor'` | Icon fill or stroke color. |
| `strokeWidth` | `number \| string` | `1.5` | Override visual stroke width. |
| `class` / `className` | `string` | `undefined` | Custom CSS classes. |

## License

Free for commercial and personal use under the [MIT License](https://github.com/dqev/reicon/blob/main/LICENSE).

## Credits

Thank you to all the people who contributed and supported Reicon!

<a href="https://github.com/dqev/reicon/stargazers">
  <img src="https://reicon.dev/readme-assets/stargazers.webp" alt="Reicon Stargazers & Contributors" width="800" />
</a>
