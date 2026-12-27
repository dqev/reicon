<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Qwik" width="200" />

### Official Reicon package for Qwik - open-source icon library for designers & developers

</div>

## Installation

```bash
npm install reicon-qwik
```

## Quick Start

```tsx
import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex gap-3">
    <Home size={24} color="#9B8AFB" />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} class="text-pink-500" />
  </div>
));
```

## License

MIT License - free for commercial and personal use.
