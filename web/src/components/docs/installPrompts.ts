const PM_HINT = 'Use the package manager matching the project lockfile (pnpm, bun, yarn, or npm).';

const PROMPTS: Record<string, string> = {
  'reicon-react': `Install reicon-react. ${PM_HINT}

Import icons as named PascalCase components:
import { Home, ShieldCheck, Bell } from 'reicon-react';

Usage:
<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" className="w-6 h-6 text-indigo-400" />

Props:
- size: number (default 24)
- weight: "Outline" (default) | "Filled"
- color: string (default "currentColor", supports Tailwind/CSS text color)
- secondaryColor, strokeWidth, className, and standard SVG props

Direct tree-shaking import:
import Home from 'reicon-react/icons/Home';`,

  'reicon-vue': `Install reicon-vue in this Vue 3 project. ${PM_HINT}

Usage in <script setup>:
import { Home, ShieldCheck, Bell } from 'reicon-vue';

<template>
  <Home :size={24} />
  <ShieldCheck :size={24} color="#9B8AFB" />
  <Bell weight="Filled" class="w-6 h-6" />
</template>

Props: :size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), class, strokeWidth.`,

  'reicon-svelte': `Install reicon-svelte. ${PM_HINT}

Usage:
<script>
  import { Home, ShieldCheck, Bell } from 'reicon-svelte';
</script>

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" class="w-6 h-6" />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), class.`,

  'reicon-astro': `Install reicon-astro. ${PM_HINT}

Usage in Astro frontmatter:
---
import { Home, ShieldCheck, Bell } from 'reicon-astro';
---

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" class="w-6 h-6" />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), class.`,

  'reicon-hono': `Install reicon-hono. ${PM_HINT}

Usage in Hono JSX:
import { Home, ShieldCheck, Bell } from 'reicon-hono';

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" class="w-6 h-6" />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), strokeWidth, class / className.`,

  'reicon-solid': `Install reicon-solid. ${PM_HINT}

Usage in SolidJS:
import { Home, ShieldCheck, Bell } from 'reicon-solid';

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" class="w-6 h-6" />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), strokeWidth, class / className.`,

  'reicon-preact': `Install reicon-preact. ${PM_HINT}

Usage in Preact:
import { Home, ShieldCheck, Bell } from 'reicon-preact';

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" class="w-6 h-6" />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), strokeWidth, class / className.`,

  'reicon-qwik': `Install reicon-qwik (requires @builder.io/qwik >= 1.0.0). ${PM_HINT}

Usage in Qwik:
import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex items-center gap-3">
    <Home size={24} color="#9B8AFB" />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} class="text-pink-500" />
  </div>
));

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), secondaryColor, strokeWidth, class / className.

Direct tree-shaking import:
import Home from 'reicon-qwik/icons/Home';`,

  'reicon-sprite': `Install reicon-sprite. ${PM_HINT}

Copy reicon.svg (or outline.svg / filled.svg) and reicon.css into your public assets directory, then reference icons via <use>:
<link rel="stylesheet" href="/reicon.css" />

<svg class="reicon" aria-hidden="true">
  <use href="/reicon.svg#reicon-home"></use>
</svg>

<svg class="reicon reicon-lg" style="color: #9B8AFB" aria-hidden="true">
  <use href="/reicon.svg#reicon-heart-filled"></use>
</svg>

Size helpers: .reicon-sm (16px), .reicon-md (20px), .reicon-lg (24px), .reicon-xl (32px).`,

  'reicon-swift': `Add Reicon to your Package.swift (Swift 5.9+, iOS 15+, macOS 12+, tvOS 15+, watchOS 8+):

dependencies: [
    .package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")
]

Or in Xcode: File -> Add Package Dependencies... and paste https://github.com/dqev/reicon-swift.git.

Usage in SwiftUI:
import SwiftUI
import Reicon

ReiconIcon(Reicon.home, size: 24, weight: .outline, color: .accentColor)
Reicon.search3.view(size: 24, weight: .filled)
ReiconShape(icon: Reicon.heart, weight: .filled)
    .fill(.pink)
    .frame(width: 24, height: 24)

Runtime lookup: Reicon.named("home")`,

  'reicon/reicon-laravel': `Install Reicon for Laravel Blade (PHP 8.1+, Laravel 10/11/12):
composer require reicon/reicon-laravel

Auto-discovery registers ReiconServiceProvider automatically.

Usage in Blade:
<x-reicon name="home" size="24" />
<x-reicon name="heart" weight="Filled" color="#9B8AFB" class="inline-block" />

Shorthand anonymous components:
<x-reicon::home size="20" class="text-zinc-500" />
<x-reicon::heart-filled size="20" class="text-pink-500" />

Optional raw SVG publish:
php artisan vendor:publish --tag=reicon-svg`,

  'reicon-codemod': `Migrate React icon imports to reicon-react using the zero-dependency CLI (requires Node.js >= 18).

Supported sources:
- lucide-react (295 mapped icons)
- @heroicons/react/24/outline & 20/outline (185 mapped icons)
- @heroicons/react/24/solid & 20/solid (adds weight="Filled")
- react-feather (206 mapped icons)

Preview changes safely (default dry-run):
npx reicon-codemod ./src

Apply changes in place:
npx reicon-codemod ./src --write

Restrict to one source library and print detailed report:
npx reicon-codemod ./src --from lucide --write --report`,

  'reicon-nuxt reicon-vue': `Install reicon-nuxt and reicon-vue (requires nuxt >= 3.0.0 and reicon-vue >= 1.1.0). ${PM_HINT}

Add to nuxt.config.ts:
export default defineNuxtConfig({
  modules: ['reicon-nuxt'],
  reicon: {
    prefix: 'Reicon',
    autoImport: true,
    componentName: 'Reicon',
    defaultSize: 24,
    defaultWeight: 'Outline',
  },
});

Usage with auto-imported components:
<ReiconHome />
<ReiconShieldCheck :size="32" color="#d97757" />
<ReiconAltArrowDown weight="Filled" />

Usage with dynamic component:
<Reicon name="home" :size="24" weight="Outline" color="currentColor" />
<Reicon name="alt-arrow-down" weight="Filled" :size="20" />`,

  'reicon-rails': `Install Reicon for Ruby on Rails (Ruby >= 2.6.0, railties >= 6.1).

Add to Gemfile:
gem "reicon-rails"

Run:
bundle install

Usage in ERB templates:
<%= reicon("home") %>
<%= reicon("heart", weight: :filled, size: 20, color: "#9B8AFB", class: "inline-block") %>
<%= reicon("arrow", stroke_width: 2, class: "text-zinc-500", data: { testid: "arrow-icon" }) %>

Standalone Ruby:
require "reicon/rails/helper"`,

  'Reicon.Blazor': `Install Reicon for Blazor (.NET 8 and .NET 9, Web App / Server / WebAssembly):
dotnet add package Reicon.Blazor

Add to _Imports.razor:
@using Reicon.Blazor

Usage in Razor components:
<ReiconIcon Name="home" />
<ReiconIcon Name="heart" Weight="ReiconWeight.Filled" Size="20" Color="#9B8AFB" Class="inline-block" />
<ReiconIcon Name="AngleDown" Size="1.5rem" Style="vertical-align:middle" />

Programmatic lookup:
ReiconIcons.Get("home", ReiconWeight.Outline)`,

  'reicon-angular': `Install reicon-angular (Angular 20+ standalone). ${PM_HINT}

Usage:
import { Component } from '@angular/core';
import { HomeComponent, ShieldCheckComponent } from 'reicon-angular';

@Component({
  standalone: true,
  imports: [HomeComponent, ShieldCheckComponent],
  template: \`
    <ri-home [size]="24"></ri-home>
    <ri-shield-check [size]="24" color="#9B8AFB" weight="Filled"></ri-shield-check>
  \`,
})
export class MyComponent {}

Selectors use ri-[kebab-case] prefix. Inputs: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), class.`,

  'reicon-react-native react-native-svg': `Install reicon-react-native and react-native-svg (${PM_HINT} - if using Expo, run 'npx expo install react-native-svg').

Usage:
import { Home, ShieldCheck, Bell } from 'reicon-react-native';

<Home size={24} />
<ShieldCheck size={24} color="#9B8AFB" />
<Bell size={24} weight="Filled" style={{ margin: 4 }} />

Props: size (default 24), weight ("Outline" | "Filled"), color (default "currentColor"), style.`,

  reicon: `Install reicon via package manager (${PM_HINT}) or via CDN:
<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>

JavaScript:
import { Home, ShieldCheck } from 'reicon';
document.body.appendChild(Home({ size: 24, weight: 'Outline' }));

Web Component:
<re-icon icon="home" size="24"></re-icon>
<re-icon icon="shield-check" size="24" weight="filled" color="#9B8AFB"></re-icon>`,

  'reicon-mcp': `Add Reicon MCP to your agent config (.cursor/mcp.json, claude_desktop_config.json, or windsurf):

{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["-y", "reicon-mcp"]
    }
  }
}

Available Agent Tools:
- search_icons({ query: "icon keyword" }) -> Search all 2,700+ Reicon icons
- view_icon({ name: "heart", weight: "Filled" }) -> Inspect SVG
- apply_icon({ name: "heart", framework: "react" }) -> Generates ready-to-use framework component & import

CLI:
npx reicon-mcp search "settings"
npx reicon-mcp apply bell --framework react`,
};

export function getInstallPrompt(packageName: string): string {
  return (
    PROMPTS[packageName] ??
    `Install ${packageName} using the project lockfile (pnpm, bun, yarn, or npm), and import icons as PascalCase named components.`
  );
}
