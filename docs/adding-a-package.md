# Adding a New Package Checklist (For Agents & Contributors)

Use this checklist whenever adding a new framework or platform package to Reicon so nothing gets missed (docs, website, snippets, OG images, LLMs, SEO, or scripts).

For regenerating packages after adding new icons, contributing fixes, and syncing standalone repositories (`reicon-swift`, `reicon-laravel`, `reicon-rails`, `Reicon.Blazor`), see [managing-packages.md](./managing-packages.md).

Reference commits:
- `fb403cc` - `(Add): HonoJS, Preact , SolidJS package`

---

## 1. Package Source, Build & Tests

- [ ] Create `packages/reicon-<name>/`:
  - [ ] Package manifest (`package.json`, `Package.swift`, `composer.json`, `pubspec.yaml`, etc.)
  - [ ] `.gitignore` (ignore generated build artifacts like `dist/`, `src/icons/`, `.build/`, etc.)
  - [ ] Generator script (`scripts/build.cjs` or `scripts/build.py`) reading from `data/icon-data.json`
    - Preserve `fill-rule`, `opacity`, `transform`, and `stroke-dasharray` where supported
    - Rewrite `fill="white"` to `currentColor`
    - Handle newline whitespace safely when collapsing SVGs (`\s*\n\s*` -> `' '`, never `''`)
    - Use SVG spec defaults (`stroke-width: 1`, `linecap: butt`, `linejoin: miter`) when omitted
  - [ ] Automated test/verification script (`test/verify.mjs`, `swift test`, etc.)
    - Verify icon count, valid XML/JS/TS/syntax, no duplicate IDs, no raw `fill="white"`, and valid `exports`/`files`/`types`
  - [ ] `README.md` with install, quick start, props/API table, and MIT license
- [ ] Run build + tests and fix every failure before touching website files.

---

## 2. Root Scripts & Repo Docs

- [ ] `package.json`
  - [ ] Add `build:<name>` script
  - [ ] Append `npm run build:<name>` to `build:packages`
- [ ] `README.md`
  - [ ] Add a row in the **Packages** table (logo, package name, shieldcn version/registry badge, docs link, source link)
- [ ] `packages/README.md`
  - [ ] Add package row and build command
- [ ] `CONTRIBUTING.md`
  - [ ] Add `packages/reicon-<name>/` and `docs/<name>/index.md`
- [ ] `docs/project-structure.md`
  - [ ] Add `packages/reicon-<name>/` and `docs/<name>/index.md`
- [ ] `scripts/bump-versions.mjs`
  - [ ] Add npm packages (`package.json` based) only; skip SPM/Composer/Maven/pub.dev packages unless handled separately

---

## 3. Framework Logo & OG Image

- [ ] `web/public/framework-logos/<name>.svg`
  - Clean transparent vector emblem (readable at `14px` snippet tabs and `48px` package cards)
- [ ] `web/public/og/docs-<name>.png` (`1200x630` PNG)
  - Match `web/public/og/docs.png` / `docs-astro.png` style (top-left `R` mascot + bottom-right `/docs/<name>`)

---

## 4. Docs Site & Sidebar

- [ ] `docs/<name>/index.md` (source markdown used for copy/download-as-markdown and LLM reference)
- [ ] `web/src/components/docs/framework/icons.tsx`
  - [ ] Export `<Name>Icon` (using `useId()` for any SVG `<defs>` gradient/clipPath IDs)
  - [ ] Wire into `FrameworkIcon`
- [ ] `web/src/components/docs/framework/constants.tsx`
  - [ ] Add to `FRAMEWORKS`
- [ ] `web/src/components/docs/framework/helpers.ts`
  - [ ] Add section ID, label, and `getOnThisPageSections` entries (mark `isStandaloneFramework` if it does not share the React/JS props/weights sections)
- [ ] `web/src/components/docs/installPrompts.ts`
  - [ ] Add install prompt entry
- [ ] `web/src/pages/docs/frameworks/<Name>Docs.tsx`
  - [ ] Reuse `JsxFrameworkDocs` for JSX packages, or write a standalone guide matching `FlutterDocs`/`ComposeDocs`/`SwiftDocs`/`SpriteDocs`/`LaravelDocs`
- [ ] `web/src/pages/docs/useDocs.ts`
  - [ ] Import `docs/<name>/index.md?raw` and wire into `getDocsPath`, `getActiveFwDocs`, and returned object
- [ ] `web/src/pages/docs/DocsContent.tsx`
  - [ ] Add `<Name>Docs` render branch and mention in `/docs` intro paragraph
- [ ] `web/src/pages/docs/DocsPage.tsx`
  - [ ] Pass `<name>Docs` prop from `useDocs` to `DocsContent`
- [ ] Check `web/src/components/docs/sidebar/Left.tsx` dropdown height if the framework list grows

---

## 5. Website Pages & Icon Detail Snippets

- [ ] `web/src/pages/packages/data.tsx`
  - [ ] Add card with accurate fallback `version`, `guideUrl`, `sourceUrl`, and `npmUrl` / `registryLabel`
- [ ] `web/src/pages/icon/Snippets.tsx`
  - [ ] Export `<Name>Logo` and `<Name>Snippet`
- [ ] `web/src/pages/icon/CodeTabs.tsx`
  - [ ] Render `<Name>Snippet`
- [ ] `web/src/pages/icon/useIconDetail.tsx`
  - [ ] Add `<name>` to `codeTab` union, raw copyable string, and `CODE_TABS`
- [ ] `web/src/pages/home/Home.tsx`
  - [ ] Update JSON-LD `Dataset.distribution`, `keywords`, and `HowTo` install step
- [ ] `web/src/pages/faq/FaqPage.tsx`, `web/src/pages/faq/FaqHelmet.tsx`, `web/src/pages/home/FAQ.tsx`
  - [ ] Update supported frameworks copy
- [ ] `web/index.html`
  - [ ] Update `meta[name="description"]`, `og:description`, `twitter:description`, and JSON-LD FAQ/app descriptions

---

## 6. AI / LLM Context Files (Hand-Maintained!)

> `scripts/generate-llm-assets.mjs` only generates `llms-icons.txt`. The files below must be updated manually:

- [ ] `web/public/llms.txt`
  - [ ] Intro summary, Agent Quick Start, package section, and direct-import list (if applicable)
- [ ] `web/public/llms-full.txt`
  - [ ] Package versions table and full framework usage section
- [ ] `web/src/docs/PROMPT.md`
  - [ ] Packages list, install/import/usage table row, and weight notes

---

## 7. SEO, Sitemap & Metadata Generation

- [ ] `scripts/seo/config.mjs`
  - [ ] Add `/docs/<name>` to `ROUTES` (pointing to `og('docs-<name>.png')`) and `VOLATILE_ROUTES`
  - [ ] Update `SITE_DEFAULTS`, `/`, `/docs`, `/packages`, and `GLOBAL_JSON_LD` descriptions/keywords
- [ ] `scripts/seo/update-helmets.mjs`
  - [ ] Add `['<name>', 'docs/<name>']` to `frameworkPairs`
- [ ] Run generators:
  ```bash
  node scripts/seo/update-helmets.mjs
  node scripts/generate-sitemap.mjs   # updates sitemap.xml + sitemap-index.xml
  ```

---

## 8. Final Verification Before Publishing

- [ ] Use hyphens (`-`) instead of em dashes (`—`) in UI copy
- [ ] Run `npm run lint` (`node node_modules/typescript/bin/tsc --noEmit`)
- [ ] Run the new package's build + test suite
- [ ] Verify `/docs/<name>`, `/packages`, and `/icon/home` render cleanly in the browser
- [ ] Check `git status` to make sure generated/ignored artifacts are not committed unexpectedly
