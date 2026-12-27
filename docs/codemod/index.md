# Reicon Codemod

Zero-dependency codemod CLI (`reicon-codemod`) to migrate React icon imports to `reicon-react`.

## Supported Sources

- `lucide-react` (295 mapped icons)
- `@heroicons/react/24/outline` (185 mapped icons)
- `@heroicons/react/20/outline` (185 mapped icons)
- `@heroicons/react/24/solid` (adds `weight="Filled"` to JSX usages)
- `@heroicons/react/20/solid` (adds `weight="Filled"` to JSX usages)
- `react-feather` (206 mapped icons)

---

## Quick Start

By default, `reicon-codemod` runs in **dry-run mode** and does not modify any files.

```bash
# Preview changes safely (default dry-run)
npx reicon-codemod ./src

# Apply changes in place
npx reicon-codemod ./src --write
```

---

## Filter by Source Library

Use `--from` to restrict migration to a single icon package:

```bash
npx reicon-codemod ./src --from lucide --write
npx reicon-codemod ./src --from heroicons --write
npx reicon-codemod ./src --from feather --write
```

---

## Detailed Report

Print per-file migrated and skipped icon lists:

```bash
npx reicon-codemod ./src --report
```

---

## CLI Options

| Flag | Description |
|------|-------------|
| `<paths...>` | One or more files or directories to scan (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.mts`, `.cts`). |
| `--from auto\|lucide\|heroicons\|feather` | Source icon library filter (default: `auto`). |
| `--write` | Write updated files to disk. |
| `--dry-run` | Preview changes without modifying files (default). |
| `--report` | Print detailed per-file migrated and skipped icon lists. |
| `--help`, `-h` | Show usage help. |

---

## Safety Guarantees

- **Zero runtime dependencies** - requires only Node.js >= 18.
- **Verified mappings** - every target icon in `icon-map.json` is validated at build time against `data/icon-data.json` using the exact same `toPascalCase` and deduplication logic as `reicon-react` (2,707 exports).
- **Never breaks unmapped code** - unmapped icons and `type` specifiers stay cleanly in their original import statements.
- **Alias-aware** - preserves aliased imports like `import { Search as SearchIcon } from 'lucide-react'` and avoids renaming identifiers when collisions or non-JSX references exist.
- **Safe directory filtering** - automatically skips `node_modules`, `.git`, `dist`, and `build`.
