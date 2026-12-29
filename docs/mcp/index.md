# Reicon MCP Server Guide

The `reicon-mcp` package exposes Reicon icons to AI agents and automation tools through the Model Context Protocol. Agents can auto-detect your project framework, search 2,700+ icons offline (~8 ms warm), inspect raw SVG markup, and generate ready-to-paste code across all **21 supported frameworks**.

## What you can accomplish
- Auto-detect the project stack (`package.json`, `composer.json`, `Gemfile`, `.csproj`, `pubspec.yaml`, `Package.swift`, `build.gradle`, `index.html`) and check if the Reicon package is already installed
- Search 2,700+ icons offline using a lightweight `311 KB` metadata index with synonym expansion and distance-1 typo correction
- Preview raw SVG markup before applying an icon (accepts kebab-case or PascalCase, defaults to `Outline`)
- Generate framework-specific imports and snippets across 21 frameworks with `framework: "auto"`
- Browse all 39 categories
- Run the same logic from a CLI for scripts and CI

---

## Installation

Install from npm or build from the monorepo:

```bash
npm install reicon-mcp
```

From source:

```bash
git clone https://github.com/dqev/reicon.git
cd reicon
npm run build:mcp
```

---

## MCP Configuration

Add the server to your MCP client. With no arguments, `reicon-mcp` starts a stdio MCP server and pre-warms the `311 KB` search index and neural model in the background.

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

For a local development build:

```json
{
  "mcpServers": {
    "reicon": {
      "command": "node",
      "args": ["./packages/reicon-mcp/dist/bin/run.cjs"]
    }
  }
}
```

---

## Recommended Agent Prompt

Add this prompt to `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, Windsurf, or Antigravity instructions:

```markdown
Use the `reicon` MCP tools whenever adding or replacing icons:
1. Search first: Call `search_icons({ query: "<concept>" })` (e.g. "padlock", "dashboard", "external link", "trash"). Never guess icon names. Each result includes `name` and exact `pascal` export.
2. Apply automatically: Call `apply_icon({ name: "<name>", framework: "auto" })`. It auto-detects your stack across 21 frameworks, checks whether the package is installed, and returns `importStatement`, `docsSnippet`, and `installCommand`.
3. Verify when unsure: Call `view_icon({ name: "<name>" })` to inspect raw SVG markup before placing.
4. Rules: Default to Outline (Filled only for active/selected states). Keep one weight per surface, use `currentColor`, add `aria-hidden="true"` on decorative icons or `aria-label` on icon-only buttons, and never hand-draw SVG paths.
```

---

## Agent Workflow

A typical two-step flow for an agent adding an icon:

1. **Search** with concise keywords (synonyms and distance-1 typos like `dashbaord`, `seacrh`, `suers` are handled automatically):

```
search_icons({ query: "dashboard" })
```

2. **Apply** with auto framework detection:

```
apply_icon({
  name: "layout",
  framework: "auto",
  size: 20
})
```

The tool returns `{ importStatement, docsSnippet, meta }` including `packageName`, `installCommand`, `installed`, `confidence`, and `evidence`.

---

## Tools Reference

### search_icons

Input: `{ query: string, weight?: "Outline" | "Filled", limit?: number }`

Returns ranked results with `name`, `pascal`, `weight`, `category`, `tags`, and `score`. Powered by a `311 KB` metadata-only index, offline neural semantic embeddings, curated synonym groups (`padlock` → `lock`, `dashboard` → `layout`, `external link` → `arrow-up-right`, `billing` → `bill`/`invoice`/`receipt`), and distance-1 Damerau-Levenshtein typo correction.

### detect_framework

Input: `{ projectDir?: string }`

Inspects project config files and returns `{ framework, packageName, installCommand, installed, confidence, evidence, projectDir }`.

### view_icon

Input: `{ name: string, weight?: "Outline" | "Filled" }`

Accepts kebab-case (`"inbox"`) or PascalCase (`"Inbox"`). Weight defaults to `"Outline"`. Lazily loads raw SVG geometry and returns `{ name, weight, availableWeights, category, tags, viewBox, svg }`.

### apply_icon

Input:

```ts
{
  name: string; // kebab-case or PascalCase
  weight?: "Outline" | "Filled"; // defaults to "Outline"
  framework?: "auto" | "react" | "react-native" | "vue" | "nuxt" | "svelte" | "angular" | "astro" | "hono" | "solid" | "preact" | "qwik" | "sprite" | "vanilla" | "html" | "svg" | "flutter" | "compose" | "swift" | "laravel" | "rails" | "blazor"; // defaults to "auto"
  projectDir?: string;
  size?: number; // defaults to 24
  color?: string; // defaults to "currentColor"
}
```

Returns `{ importStatement, docsSnippet, meta }`.

### list_categories

No input. Returns all 39 distinct category values from the dataset.

---

## CLI Usage

```bash
npx reicon-mcp search "dashboard"
npx reicon-mcp detect .
npx reicon-mcp view heart --weight Filled
npx reicon-mcp apply heart --framework auto --size 20
npx reicon-mcp categories
```

### Scripted file insertion

For CI or scripts without an agent supervising edits:

```bash
npx reicon-mcp apply heart --framework auto --file src/App.tsx --marker "{/* ICON */}"
```

This replaces the exact marker with the snippet and inserts the import at the top if missing. Exits non-zero if the marker is not found.

---

## Offline Operation & Performance

The `311 KB` search index and `940 KB` semantic model weights are bundled at build time and pre-warmed right after the MCP handshake. Zero network calls are made at runtime. Raw SVG paths are lazy-loaded only when `view_icon` or `apply_icon(framework: "svg")` is called.

Run the live stdio benchmark anytime with:

```bash
npm run build:mcp && npm --prefix packages/reicon-mcp test
```
