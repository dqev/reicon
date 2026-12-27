<div align="center">

# reicon-codemod

Zero-dependency codemod CLI to migrate React icon imports to [`reicon-react`](https://www.npmjs.com/package/reicon-react).

[![Docs](https://img.shields.io/badge/Docs-reicon.dev-9B8AFB?style=flat-square)](https://reicon.dev/docs/react)
[![License](https://img.shields.io/badge/License-MIT-9B8AFB?style=flat-square)](https://github.com/dqev/reicon/blob/main/LICENSE)

</div>

## Supported Sources

- `lucide-react`
- `@heroicons/react/24/outline`
- `@heroicons/react/20/outline`
- `@heroicons/react/24/solid` (adds `weight="Filled"` to JSX usages)
- `@heroicons/react/20/solid` (adds `weight="Filled"` to JSX usages)
- `react-feather`

## Usage

By default, `reicon-codemod` runs in **dry-run mode** and does not modify any files.

```bash
# Preview changes safely (default dry-run)
npx reicon-codemod ./src

# Apply changes in place
npx reicon-codemod ./src --write

# Restrict migration to one icon library
npx reicon-codemod ./src --from lucide --write
npx reicon-codemod ./src --from heroicons --write
npx reicon-codemod ./src --from feather --write

# Print a detailed per-file migration report
npx reicon-codemod ./src --report
```

## CLI Options

| Flag | Description |
| ---- | ----------- |
| `<paths...>` | One or more files or directories to scan (`.js`, `.jsx`, `.ts`, `.tsx`, `.mjs`, `.cjs`, `.mts`, `.cts`). |
| `--from auto\|lucide\|heroicons\|feather` | Source icon library filter (default: `auto`). |
| `--write` | Write updated files to disk. |
| `--dry-run` | Preview changes without modifying files (default). |
| `--report` | Print detailed per-file migrated and skipped icon lists. |
| `--help`, `-h` | Show usage help. |

## Safety Guarantees

- **Zero runtime dependencies** — requires only Node.js >= 18.
- **Verified mappings** — every target icon in `icon-map.json` is validated at build time against `data/icon-data.json` using the exact same `toPascalCase` and deduplication logic as `reicon-react`.
- **Never breaks unmapped code** — unmapped icons and `type` specifiers stay cleanly in their original import statements.
- **Alias-aware** — preserves aliased imports like `import { Search as SearchIcon } from 'lucide-react'` and avoids renaming identifiers when collisions or non-JSX references exist.
- **Safe directory filtering** — automatically skips `node_modules`, `.git`, `dist`, and `build`.

## License

MIT © [devchauhan](https://devc.in)
