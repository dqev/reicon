<div align="center">

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon Laravel" width="200" />

### Official Reicon Blade components for Laravel - 2707+ Outline & Filled icons

</div>

## Installation

```bash
composer require reicon/reicon-laravel
```

Auto-discovery registers `ReiconServiceProvider` automatically.

## Usage

```blade
{{-- Dynamic component --}}
<x-reicon name="home" size="24" />
<x-reicon name="heart" weight="Filled" color="#9B8AFB" class="inline-block" />

{{-- Anonymous shorthand components --}}
<x-reicon::home size="20" class="text-zinc-500" />
<x-reicon::heart-filled size="20" class="text-pink-500" />
```

## Publish Raw SVGs (Optional)

```bash
php artisan vendor:publish --tag=reicon-svg
```

## License

MIT License - free for personal and commercial use.
