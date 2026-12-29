<div align="center">

<br/>
<br/>

<img src="https://reicon.dev/readme-assets/banner.webp" alt="Reicon MCP" width="200" />

<br/>

### Official Reicon MCP server & CLI - open-source icon library for designers & developers

[![npm](https://img.shields.io/npm/v/reicon-mcp?style=flat-square&label=reicon-mcp&color=9B8AFB)](https://www.npmjs.com/package/reicon-mcp)
[![Docs](https://img.shields.io/badge/Docs-reicon.dev-9B8AFB?style=flat-square)](https://reicon.dev/docs/mcp)
[![License](https://img.shields.io/badge/License-MIT-9B8AFB?style=flat-square)](https://github.com/dqev/reicon/blob/main/LICENSE)

</div>

<br/>

MCP server and CLI for searching, previewing, and applying 2,700+ Reicon icons across **21 frameworks**. Uses a lightweight `311 KB` metadata-only search index with offline semantic search (~8 ms warm), distance-1 typo correction, and **auto framework detection** (`framework: "auto"`).

## Installation & Setup

Add to your MCP client configuration (Claude Code, Cursor, Windsurf, Codex, or Antigravity):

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

Or run directly from a local build:

```json
{
  "mcpServers": {
    "reicon": {
      "command": "node",
      "args": ["/path/to/reicon/packages/reicon-mcp/dist/bin/run.cjs"]
    }
  }
}
```

## Recommended Agent Prompt

Add this prompt to `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, Windsurf, or Antigravity instructions:

```markdown
Use the `reicon` MCP tools whenever adding or replacing icons:
1. Search first: Call `search_icons({ query: "<concept>" })` (e.g. "padlock", "dashboard", "external link", "trash"). Never guess icon names. Each result includes `name` and exact `pascal` export.
2. Apply automatically: Call `apply_icon({ name: "<name>", framework: "auto" })`. It auto-detects your stack across 21 frameworks, checks whether the package is installed, and returns `importStatement`, `docsSnippet`, and `installCommand`.
3. Verify when unsure: Call `view_icon({ name: "<name>" })` to inspect raw SVG markup before placing.
4. Rules: Default to Outline (Filled only for active/selected states). Keep one weight per surface, use `currentColor`, add `aria-hidden="true"` on decorative icons or `aria-label` on icon-only buttons, and never hand-draw SVG paths.
```

## MCP Tools

| Tool | Description |
| :--- | :--- |
| `search_icons` | Offline search across 2,700+ icons returning exact `name` and `pascal` exports. Handles synonyms and distance-1 typos. |
| `detect_framework` | Detect project framework, Reicon package, `installCommand`, and whether it is already installed. |
| `view_icon` | Return raw SVG markup and metadata (accepts kebab-case or PascalCase, defaults to `Outline`). |
| `apply_icon` | Generate ready-to-paste imports and snippets for all 21 frameworks (`framework: "auto"` default). |
| `list_categories` | List all 39 icon categories. |

Supported frameworks: `react`, `react-native`, `vue`, `nuxt`, `svelte`, `angular`, `astro`, `hono`, `solid`, `preact`, `qwik`, `sprite`, `vanilla`, `html`, `svg`, `flutter`, `compose`, `swift`, `laravel`, `rails`, `blazor` (plus `auto`).

## CLI

```bash
# Search (with typo & synonym support)
npx reicon-mcp search "dashboard"
npx reicon-mcp search "dashbaord"

# Auto-detect project framework
npx reicon-mcp detect .

# Preview icon metadata and SVG (defaults to Outline)
npx reicon-mcp view heart --weight Filled

# Generate framework code (auto-detects stack by default)
npx reicon-mcp apply heart --framework auto --size 20

# List categories
npx reicon-mcp categories
```

### File Write Mode

For automated scripts and CI, replace a marker string in a target file:

```bash
npx reicon-mcp apply heart --framework auto --file src/App.tsx --marker "{/* ICON */}"
```

The marker must exist in the file.

## Benchmark

Run the live stdio MCP benchmark and auto-detection test suite:

```bash
npm run build:mcp && npm --prefix packages/reicon-mcp test
```

## License

Free for commercial and personal use under the [MIT License](https://github.com/dqev/reicon/blob/main/LICENSE).
