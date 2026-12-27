# Managing & Contributing to Reicon Packages (Agent & Contributor Guide)

This document is the canonical operational guide for **maintainers, contributors, and AI agents** working on Reicon packages - especially when new icons are added to `data/icon-data.json` or when syncing standalone (separate-repository) packages.

For adding a brand-new framework package to the website, docs, SEO, and LLMs, see [adding-a-package.md](./adding-a-package.md).

---

## 1. Architecture: Single Source of Truth

All icon geometry and metadata live in one file:

```text
data/icon-data.json
```

- **UI icons:** `data.icons` (2,627 icons, Outline & Filled weights)
- **Brand logos:** `data.logos.logos` (80 logos, Outline only; name collisions with UI icons are suffixed `-logo`, e.g. `signal` vs `signal-logo`)
- **Total:** **2,707** distinct icons / **5,334** Outline + Filled SVGs

Every package under `packages/` is generated from `data/icon-data.json` (except `reicon-file`, which reads file-icon assets, and `reicon-codemod`, which maps third-party icon names to `reicon-react`).

> **Rule #1:** Inside the `dqev/reicon` monorepo, **never hand-edit generated icon output directories**. Always edit the generator script (`scripts/build.cjs`, `scripts/build.py`, or `tool/build_*.py`) or `data/icon-data.json`, then regenerate.

---

## 2. Package Inventory & Distribution Matrix

### A. Monorepo npm / JS Packages (published from `dqev/reicon`)

| Directory | Package / Registry | Output (gitignored) | Build Command | Test Command |
| :--- | :--- | :--- | :--- | :--- |
| `packages/reicon` | npm `reicon` | `dist/` (incl. CDN) | `npm run build:js && npm run build:cdn:min` | - |
| `packages/reicon-file` | npm `reicon-file` | `dist/` | `npm run build:file` | - |
| `packages/reicon-react` | npm `reicon-react` | `dist/` | `npm run build:react` | - |
| `packages/reicon-react-native` | npm `reicon-react-native` | `dist/` | `npm run build:react-native` | - |
| `packages/reicon-vue` | npm `reicon-vue` | `dist/` | `npm run build:vue` | - |
| `packages/reicon-nuxt` | npm `reicon-nuxt` | `dist/` | `npm run build:nuxt` | `npm --prefix packages/reicon-nuxt test` |
| `packages/reicon-svelte` | npm `reicon-svelte` | `dist/` | `npm run build:svelte` | - |
| `packages/reicon-astro` | npm `reicon-astro` | `dist/` | `npm run build:astro` | - |
| `packages/reicon-angular` | npm `reicon-angular` | `dist/` | `npm run build:angular` | - |
| `packages/reicon-hono` | npm `reicon-hono` | `dist/` | `npm run build:hono` | - |
| `packages/reicon-solid` | npm `reicon-solid` | `dist/` | `npm run build:solid` | - |
| `packages/reicon-preact` | npm `reicon-preact` | `dist/` | `npm run build:preact` | - |
| `packages/reicon-qwik` | npm `reicon-qwik` | `dist/` | `npm run build:qwik` | `npm --prefix packages/reicon-qwik test` |
| `packages/reicon-sprite` | npm `reicon-sprite` | `dist/` | `npm run build:sprite` | `npm --prefix packages/reicon-sprite test` |
| `packages/reicon-codemod` | npm `reicon-codemod` | `dist/` | `npm run build:codemod` | `npm --prefix packages/reicon-codemod test` |
| `packages/reicon-mcp` | npm `reicon-mcp` (root `private: true`) | `dist/` | `npm run build:mcp` | - |
| `packages/reicon-vscode` | VS Code Marketplace | `dist/` | `npm run build:vscode` | - |
| `packages/reicon-figma` | Figma Plugin | `Reicon/ui.html` | `npm run build:figma` | - |

### B. Monorepo Non-npm Packages (published from `dqev/reicon`)

| Directory | Package / Registry | Generator | Version File |
| :--- | :--- | :--- | :--- |
| `packages/reicon-flutter` | pub.dev `reicon_flutter` | `python3 packages/reicon-flutter/tool/build_dart.py` (not in `build:packages`) | `packages/reicon-flutter/pubspec.yaml` |
| `packages/reicon-compose` | JitPack `dev.reicon:reicon-compose` | `npm run build:compose` (`tool/build_kotlin.py`) | Git tag (`VERSION` env var in `library/build.gradle.kts`) |

### C. Standalone / Separate-Repo Packages

These packages have their source & generator inside `packages/` in `dqev/reicon`, **and** are mirrored/released from their own public GitHub repositories so native package managers (SwiftPM, Composer/Packagist, RubyGems, NuGet) can consume them cleanly.

> **Critical difference:** In `dqev/reicon`, each package's generated icon folder is **gitignored**. In its **standalone release repository**, those generated icon files **must be committed** (or packaged into the built artifact) so consumers receive the full icon set.

| Monorepo Source | Standalone Repo | Registry / Package | Generated Folder (gitignored here, included in standalone) | Version File | Build Command | Test Command |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `packages/reicon-swift` | `https://github.com/dqev/reicon-swift` | SwiftPM `Reicon` | `Sources/Reicon/Generated/` | Git tag (`X.Y.Z`) | `npm run build:swift` | `swift test` in `packages/reicon-swift` |
| `packages/reicon-laravel` | `https://github.com/dqev/reicon-laravel` | Packagist `reicon/reicon-laravel` | `resources/svg/`, `resources/views/` | Git tag (`X.Y.Z`) | `npm run build:laravel` | `node packages/reicon-laravel/test/verify.mjs` |
| `packages/reicon-rails` | `https://github.com/dqev/reicon-rails` | RubyGems `reicon-rails` | `lib/reicon/rails/svg/` | `lib/reicon/rails/version.rb` | `npm run build:rails` | `ruby packages/reicon-rails/test/verify.rb && node packages/reicon-rails/test/verify_svgs.mjs` |
| `packages/reicon-blazor` | `https://github.com/dqev/reicon-blazor` | NuGet `Reicon.Blazor` | `Generated/` | `<Version>` in `Reicon.Blazor.csproj` | `npm run build:blazor` | `node packages/reicon-blazor/test/verify.mjs` |

---

## 3. Workflow A: After Adding New Icons to `data/icon-data.json`

Follow these steps in order whenever icons or logos are added, renamed, or modified:

- [ ] **1. Validate source data**
  ```bash
  npm run validate:icons
  ```
  Verify every new icon uses:
  - 24x24 `viewBox`
  - `kebab-case` key name
  - `currentColor` (no hardcoded `fill="white"` or random hex colors)
  - Both `Outline` and `Filled` weights where applicable (logos are Outline-only)
  - Optimized SVG markup with no editor metadata

- [ ] **2. Regenerate monorepo icon indices & all packages**
  ```bash
  npm run build:packages
  python3 packages/reicon-flutter/tool/build_dart.py
  ```
  > Note: `build:packages` runs `sync:icons` and builds all JS/TS/Swift/Laravel/Rails/Blazor/VSCode/MCP/Compose packages, but does **not** currently run `build_dart.py` for Flutter - run it explicitly.

- [ ] **3. Run website & metadata generators (if deploying `reicon.dev`)**
  ```bash
  node scripts/generate-website-search-index.mjs
  node scripts/generate-llm-assets.mjs
  node scripts/seo/update-helmets.mjs
  node scripts/generate-sitemap.mjs
  ```

- [ ] **4. Run tests & type checks**
  ```bash
  npm run lint
  npm --prefix packages/reicon-qwik test
  npm --prefix packages/reicon-sprite test
  npm --prefix packages/reicon-codemod test
  npm --prefix packages/reicon-nuxt test
  node packages/reicon-laravel/test/verify.mjs
  ruby packages/reicon-rails/test/verify.rb
  node packages/reicon-rails/test/verify_svgs.mjs
  node packages/reicon-blazor/test/verify.mjs
  ```
  If Swift is installed, also run:
  ```bash
  cd packages/reicon-swift && swift test
  ```

- [ ] **5. Verify icon count parity**
  Confirm the new total icon count matches across:
  - `data/icon-data.json` (UI icons + logos; note `signal` vs `signal-logo`)
  - Generated JS packages (`dist/`), `reicon-sprite`, `reicon-laravel` (`resources/svg/`), `reicon-rails` (`lib/reicon/rails/svg/`), `reicon-swift` (`Sources/Reicon/Generated/`), `reicon-blazor` (`Generated/`)
  - Zero duplicate IDs and valid XML

- [ ] **6. Update human-maintained docs if the displayed icon count changed**
  Check `README.md`, `web/index.html`, `web/public/llms.txt`, `web/public/llms-full.txt`, and `web/src/docs/PROMPT.md`.

- [ ] **7. Sync & release packages**
  - Monorepo npm packages -> Section 5
  - Standalone repos (`swift`, `laravel`, `rails`, `blazor`) -> Section 4

---

## 4. Workflow B: Syncing & Releasing Standalone Repositories

Whenever you update icons, rendering logic, or metadata for a standalone package, follow this exact cycle.

### General Sync Rules
1. Make all source/generator edits inside `dqev/reicon/packages/reicon-<name>/` first - **not** directly in the standalone repo (otherwise the next sync will overwrite your change).
2. Run the generator in `dqev/reicon` and pass all local verification tests.
3. Copy the **runtime package contents + generated icon files** into your local clone of the standalone repo (do **not** copy `scripts/` or monorepo-only tests unless the standalone repo expects them).
4. **Never commit temporary `*-release/` folders** inside `dqev/reicon`. If you stage a folder inside the monorepo for copying, delete it immediately after pushing.
5. Keep the standalone repo's own `.github/workflows/check.yml` compatible with running **standalone** (do not reference monorepo `data/icon-data.json` or `scripts/build.cjs`).
6. Always run CI/tests in the standalone repo before tagging/publishing.

### Per-Package Release Steps

#### `reicon-swift` (`dqev/reicon-swift` - SwiftPM)
1. Run `npm run build:swift` and `swift test` inside `packages/reicon-swift/`.
2. Copy into your `dqev/reicon-swift` clone: `Package.swift`, `README.md`, `LICENSE`, `.gitignore`, `Sources/` (**including `Sources/Reicon/Generated/`**), and `Tests/`.
3. Verify `Sources/Reicon/Generated/` is **not** ignored in the standalone `.gitignore`.
4. Commit, push to `main`, create a git tag (e.g. `1.0.1`), push the tag, and publish a GitHub Release on `dqev/reicon-swift`.

#### `reicon-laravel` (`dqev/reicon-laravel` - Packagist `reicon/reicon-laravel`)
1. Run `npm run build:laravel` and `node packages/reicon-laravel/test/verify.mjs`.
2. Copy into your `dqev/reicon-laravel` clone: `composer.json`, `README.md`, `LICENSE`, `src/`, and `resources/` (**including `resources/svg/` and `resources/views/`**).
3. Ensure `resources/svg/` and `resources/views/` are **not** ignored in the standalone `.gitignore`.
4. Commit, push to `main`, wait for the `Validate PHP` GitHub Action to pass, then tag `X.Y.Z` and push the tag. Packagist auto-updates from GitHub.

#### `reicon-rails` (`dqev/reicon-rails` - RubyGems `reicon-rails`)
1. Bump `VERSION` in `packages/reicon-rails/lib/reicon/rails/version.rb`.
2. Run `npm run build:rails`, `ruby packages/reicon-rails/test/verify.rb`, and `node packages/reicon-rails/test/verify_svgs.mjs`.
3. Copy into your `dqev/reicon-rails` clone: `reicon-rails.gemspec`, `Gemfile`, `README.md`, `LICENSE`, `lib/` (**including `lib/reicon/rails/svg/`**), and standalone `.github/`.
4. Inside the standalone clone, build and push the gem:
   ```bash
   gem build reicon-rails.gemspec
   gem push reicon-rails-X.Y.Z.gem
   ```
   > RubyGems note: `gem signin` (legacy API endpoint) is retired, and older macOS Ruby (2.6.x) ignores `GEM_HOST_API_KEY`. Use a scoped API key in `~/.gem/credentials` (chmod `0600`) to push. Never paste API keys into chats or commit them.
5. Commit, push to `main`, and tag `vX.Y.Z` on `dqev/reicon-rails`.

#### `Reicon.Blazor` (`dqev/reicon-blazor` - NuGet `Reicon.Blazor`)
1. Bump `<Version>` in `packages/reicon-blazor/Reicon.Blazor.csproj`.
2. Run `npm run build:blazor` and `node packages/reicon-blazor/test/verify.mjs`.
3. Copy into your `dqev/reicon-blazor` clone: `Reicon.Blazor.csproj`, `ReiconIcon.razor`, `ReiconWeight.cs`, `_Imports.razor`, `README.md`, `LICENSE`, `Generated/`, and standalone `.github/`.
4. Ensure `Generated/` is **not** ignored in the standalone `.gitignore`.
5. Commit and push to `main` (and tag `vX.Y.Z`).
6. The standalone workflow `.github/workflows/check.yml` builds and uploads the `.nupkg` artifact (`artifacts/*.nupkg`) via `actions/upload-artifact@v4`. Download the `.nupkg` (or run `dotnet pack -c Release` locally if `.NET 8` is installed) and upload it to [nuget.org](https://www.nuget.org/packages/manage/upload) (or push via `dotnet nuget push`).
7. NuGet validation and indexing normally takes ~5-60 minutes after upload.

---

## 5. Workflow C: Publishing Monorepo Packages

### npm Packages
1. Bump versions in `packages/reicon-*/package.json` using the interactive script (covers npm packages only):
   ```bash
   node scripts/bump-versions.mjs --list   # inspect current versions
   node scripts/bump-versions.mjs          # bump versions interactively
   ```
2. Rebuild the package(s) you are publishing (e.g. `npm run build:react`).
3. **Always publish from `dist/`** when the package generates `dist/package.json` (this is required for packages like `reicon-mcp`, where root `package.json` has `"private": true`):
   ```bash
   cd packages/reicon-<name>/dist
   npm publish
   ```
4. Update fallback display versions in `web/src/pages/packages/data.tsx` (and `web/public/llms-full.txt` if major/minor versions changed).

### `reicon-flutter` (pub.dev)
1. Bump `version:` in `packages/reicon-flutter/pubspec.yaml` and add an entry in `CHANGELOG.md`.
2. Regenerate: `python3 packages/reicon-flutter/tool/build_dart.py`.
3. From `packages/reicon-flutter/`, run `dart pub publish --dry-run` then `dart pub publish`.

### `reicon-compose` (JitPack)
1. Run `npm run build:compose`.
2. Push changes to `dqev/reicon` and create a Git tag matching the release version (JitPack injects `VERSION` automatically).

---

## 6. Contributor Guide (How External Contributors Should Help)

### Adding or Fixing Icons
1. Fork and clone `dqev/reicon`.
2. Edit **`data/icon-data.json`** only (do not edit generated files across `packages/`).
3. Run `npm run validate:icons`.
4. Run `npm run build:packages` (or at minimum `npm run build:react`) and preview with `npm run dev`.
5. Submit a PR to `dqev/reicon` with Conventional Commits (`feat: add <icon-name>` or `fix: update <icon-name>`). Maintainers will rebuild and publish downstream packages and standalone repos after merge.

### Fixing a Bug in a Monorepo Package
1. Edit the source template or generator script in `packages/reicon-<name>/` (never edit `dist/`).
2. Run the package's build command and test suite (if present).
3. Run `npm run lint` (`tsc --noEmit`).
4. Open a PR against `main` in `dqev/reicon`.

### Fixing a Bug in a Standalone Package (`swift`, `laravel`, `rails`, `blazor`)
- **Preferred:** Open a PR against **`dqev/reicon`** under `packages/reicon-<name>/` so the fix is preserved across future icon regenerations.
- **If you open a PR directly on a standalone repo** (e.g. `dqev/reicon-swift`), clearly note in the PR description that the same change needs to be mirrored back to `dqev/reicon/packages/reicon-<name>/` so the next icon sync does not revert it.
- Do **not** include unrelated regenerated diffs unless the PR is specifically an icon sync release.

---

## 7. Checklist & Guardrails for AI Agents

When an agent is asked to update icons, sync packages, or prepare a release:

- [ ] **Check source first:** Verify changes start in `data/icon-data.json` or `packages/reicon-<name>/` templates/generators, never in generated outputs inside `dqev/reicon`.
- [ ] **Run tests before syncing:** Never copy or package a build that has failing XML, syntax, lookup, or count checks.
- [ ] **Check `git status --short`:** Ensure no temporary `*-release/` folders, `.gem`, `.nupkg`, `dist/`, or gitignored generated folders remain untracked inside `dqev/reicon`.
- [ ] **Verify `signal` vs `signal-logo`:** Always account for the UI/logo name overlap (`2,627 + 80 = 2,707` distinct icons, `2,627` Filled variants, `5,334` total SVGs as of v1.0.0).
- [ ] **Check `check-list` vs `checklist`:** Packages doing PascalCase-to-kebab conversion must keep both icons resolvable (e.g. `CheckListNotes` in Vue/Nuxt, internal-uppercase kebab resolution in Blazor).
- [ ] **Never publish, push, or tag without explicit user instruction.** Prepare, build, test, and report exact commands.
- [ ] **Never echo, store, or commit API keys/tokens** (npm, RubyGems, NuGet, GitHub). If a user pastes a credential prefix, advise rotating it.
- [ ] **Use hyphens (`-`), not em dashes (`—`),** in UI copy and generated docs.
- [ ] **Keep `scripts/bump-versions.mjs` for npm packages only**; bump `version.rb`, `.csproj`, `pubspec.yaml`, and standalone git tags explicitly.
