You are working with **Reicon** - an MIT-licensed library of 2,676 handcrafted icons in 38 categories, with Outline and Filled weights for every icon. No account, license key, or attribution required.

Packages: `reicon-react`, `reicon-vue`, `reicon-nuxt`, `reicon-svelte`, `reicon-angular`, `reicon-astro`, `reicon-hono`, `reicon-solid`, `reicon-preact`, `reicon-qwik`, `reicon-sprite`, `reicon-react-native`, `reicon` (vanilla JS), HTML/CDN, Flutter, Jetpack Compose, SwiftUI (`reicon-swift`), Laravel Blade (`reicon-laravel`), Ruby on Rails (`reicon-rails`), Blazor (`Reicon.Blazor`), and Codemod CLI (`reicon-codemod`).

---

## Rules (never break these)

1. **Search first.** Never guess or invent an icon name. Use `search_icons` (returns `name` + exact `pascal`) or the CLI first.
2. **Use the exact component name.** Kebab → PascalCase: `arrow-up-right` → `ArrowUpRight`, `credit-card` → `CreditCard`.
3. **One library only.** Never mix Reicon with Lucide, Heroicons, Phosphor, Font Awesome, or emoji.
4. **Outline is the default weight.** Use `weight="Filled"` only for selected/active/emphasized states - not decoration.
5. **One weight per surface.** A nav row, toolbar, or card grid uses one weight throughout.
6. **Never hand-draw SVG** while Reicon has the concept. No `<path>` by hand.
7. **Never use `componentName` override.** It emits imports that don't exist.
8. **Accessible by default.** Decorative icon → `aria-hidden="true"`. Icon-only button → `aria-label` on the button, not the icon.
9. **`currentColor` for color.** Don't hardcode hex unless the design requires it.
10. **State the substitute.** If Reicon has no exact icon, pick the closest real one and say why in one sentence.

---

## Common search traps - use these instead

| You think | Actually use |
|---|---|
| `delete` | `trash` (not `profile-delete`) |
| `edit` | `pen-writing` |
| `save` | `floppy` |
| `terminal` | `browser-terminal` or `terminal-square` |
| `dashboard` | `grid` |
| `external link` | `arrow-up-right` |
| `drag` / `grip` | `reorder` |
| `spinner` | `loader` |
| `sync` | `refresh` |
| `git branch` | `sitemap` or `hierarchy` |
| `school` | `graduation-cap` |
| `align center` | `align-left` / `align-right` with text label |

---

## Framework install & usage

| Framework | Install | Import | Usage |
|---|---|---|---|
| React / Next.js | `npm i reicon-react` | `import { Trash } from 'reicon-react'` | `<Trash size={20} />` |
| Vue | `npm i reicon-vue` | `import { Trash } from 'reicon-vue'` | `<Trash :size="20" />` |
| Nuxt 3 / 4 | `npm i reicon-nuxt reicon-vue` | `modules: ['reicon-nuxt']` | `<ReiconTrash :size="20" />` or `<Reicon name="trash" :size="20" />` |
| Svelte | `npm i reicon-svelte` | `import { Trash } from 'reicon-svelte'` | `<Trash size={20} />` |
| Angular 20+ | `npm i reicon-angular` | `import { TrashComponent } from 'reicon-angular'` | `<ri-trash [size]="20"></ri-trash>` |
| Astro | `npm i reicon-astro` | `import { Trash } from 'reicon-astro'` | `<Trash size={20} />` |
| Hono | `npm i reicon-hono` | `import { Trash } from 'reicon-hono'` | `<Trash size={20} />` |
| SolidJS | `npm i reicon-solid` | `import { Trash } from 'reicon-solid'` | `<Trash size={20} />` |
| Preact | `npm i reicon-preact` | `import { Trash } from 'reicon-preact'` | `<Trash size={20} />` |
| Qwik | `npm i reicon-qwik` | `import { Trash } from 'reicon-qwik'` | `<Trash size={20} />` |
| SVG Sprite | `npm i reicon-sprite` | `reicon-sprite/reicon.css` | `<svg class="reicon"><use href="/reicon.svg#reicon-trash"></use></svg>` |
| React Native | `npm i reicon-react-native react-native-svg` | `import { Trash } from 'reicon-react-native'` | `<Trash size={20} />` |
| Vanilla JS | `npm i reicon` | `import { Trash } from 'reicon'` | `Trash({ size: 20 })` |
| HTML / CDN | `<script src="https://unpkg.com/reicon/cdn/reicon.js"></script>` | - | `<re-icon icon="trash" size="20"></re-icon>` |
| Flutter | `reicon_flutter` | `import 'package:reicon_flutter/reicon_flutter.dart'` | `reiconSvg(Reicon.outline.trash, size: 24)` |
| Compose | `dev.reicon:reicon-compose:main-SNAPSHOT` | `import dev.reicon.Trash` | `ReiconIcon(Trash.Outline, contentDescription = "Delete")` |
| SwiftUI | `.package(url: "https://github.com/dqev/reicon-swift.git", from: "1.0.0")` | `import Reicon` | `ReiconIcon(Reicon.trash, size: 20, weight: .outline)` |
| Laravel Blade | `composer require reicon/reicon-laravel` | - | `<x-reicon name="trash" size="20" />` |
| Ruby on Rails | `gem "reicon-rails"` | auto-included helper | `<%= reicon("trash", size: 20) %>` |
| Blazor | `dotnet add package Reicon.Blazor` | `@using Reicon.Blazor` | `<ReiconIcon Name="trash" Size="20" />` |
| Codemod CLI | `npx reicon-codemod ./src --write` | - | migrates `lucide-react`, `@heroicons/react`, `react-feather` to `reicon-react` |

**Filled weight:**
- React/Vue/Nuxt/Svelte/Astro/Hono/Solid/Preact/Qwik/React Native/Angular/Laravel Blade: `weight="Filled"`
- CDN: `weight="filled"` (lowercase) · SVG Sprite: `#reicon-trash-filled` · Rails: `weight: :filled`
- Vanilla JS: `{ weight: 'Filled' }` · Laravel Blade shorthand: `<x-reicon::trash-filled />`
- Compose: `Trash.Filled` · Flutter: `Reicon.filled.trash` · SwiftUI: `weight: .filled` · Blazor: `Weight="ReiconWeight.Filled"`

---

## Props

| Prop | Type | Default |
|---|---|---|
| `size` | `number \| string` | `24` |
| `color` | `string` | `currentColor` |
| `weight` | `"Outline" \| "Filled"` | `Outline` |
| `strokeWidth` | `number \| string` | source default (Outline only) |
| `className` / `class` | `string` | - |

---

## MCP tool (if available)

```json
{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["reicon-mcp"]
    }
  }
}
```

```
search_icons({ "query": "dashboard" })              // returns exact name + pascal export
detect_framework({ "projectDir": "." })             // detects stack, package & install status
apply_icon({ "name": "layout", "framework": "auto", "size": 20 })
view_icon({ "name": "layout" })                     // defaults to Outline; accepts PascalCase
list_categories()
```

`apply_icon` defaults to `framework: "auto"` (detects across 21 frameworks: React, React Native, Vue, Nuxt, Svelte, Angular, Astro, Hono, SolidJS, Preact, Qwik, Sprite, Vanilla, HTML, SVG, Flutter, Compose, SwiftUI, Laravel, Rails, Blazor) and returns `importStatement`, `docsSnippet`, `installCommand`, and `installed`.

## CLI (alternative)

```bash
npx reicon-mcp search dashboard
npx reicon-mcp detect .
npx reicon-mcp view layout --weight Filled
npx reicon-mcp apply layout --framework auto --size 20
npx reicon-mcp categories
```

---

## Quick intent → icon reference

| Need | Icon | Need | Icon |
|---|---|---|---|
| Home | `home` | Delete | `trash` |
| Dashboard | `layout` (or `grid`) | Edit | `pen-writing` |
| Search | `search` | Save | `floppy` |
| Settings | `settings` | Copy | `copy` |
| Profile | `user` | Download | `download` |
| Team | `users` | Upload | `upload` |
| Notifications | `bell` | Share | `share` |
| Close / dismiss | `x` | Refresh | `refresh` |
| Back | `arrow-left` | Add | `plus` |
| Forward | `arrow-right` | Remove | `minus` |
| Expand | `chevron-down` | Confirm | `check` |
| External link | `arrow-up-right` | Filter | `filter` |
| More actions | `more-h` | Sort | `sort` |
| Menu | `menu` | Lock | `lock` |
| Calendar | `calendar` | Unlock | `lock-open` |
| Clock | `clock` | Loading | `loader` |
| Mail | `envelope` | Success | `check-circle` |
| Message | `message` | Error | `x-circle` |
| Warning | `alert-triangle` | Info | `info-circle` |
| File | `file` | Folder | `folder` |
| Image | `image` | Code | `code` |
| Credit card | `credit-card` | Cart | `shopping-cart` |
| Wallet | `wallet` | Tag / price | `tag` |
| Star / favorite | `star` | Heart / like | `heart` |
| Shield / secure | `shield-check` | Key | `key` |
| Globe | `globe` | Database | `database` |
| Terminal | `browser-terminal` | Bug | `bug` |
| Drag / reorder | `reorder` | Layers | `layers` |
| Empty box | `box` | No results | `search` |
| Brand logos | use `reicon-file` | Flags | use `data/flag.json` |

---

## When Reicon has no exact icon (fallback ladder)

1. Search synonyms and category list first.
2. Use the nearest concept with a visible text label.
3. Terminal/dev tooling → `browser-terminal` or `terminal-square`.
4. Hierarchy/branches → `sitemap`, `hierarchy`, or `diagram`.
5. File-type / tech marks → `reicon-file` (vanilla JS / CDN web component).
6. Brand logos / flags → official SVG asset, not a package import.
7. No match at all → use text or a simple CSS shape. Never draw a new SVG.

---

## Output format

After adding icons, return:

1. The code change.
2. One line per icon: `Icon: trash → Trash (ui, Outline)`.
3. One sentence explaining the choice - only if not obvious.

If a concept is missing: `No exact Reicon icon for X; used Y because Z.`

Do not dump icon lists, alternatives, or install instructions if Reicon is already in the project.

