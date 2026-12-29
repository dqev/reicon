# Reicon MCP Agent Prompt

Add this prompt to your `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, Windsurf, or Antigravity instructions:

```markdown
Use the `reicon` MCP tools whenever adding or replacing icons:
1. Search first: Call `search_icons({ query: "<concept>" })` (e.g. "padlock", "dashboard", "external link", "trash"). Never guess icon names. Each result includes `name` and exact `pascal` export.
2. Apply automatically: Call `apply_icon({ name: "<name>", framework: "auto" })`. It auto-detects your stack across 21 frameworks, checks whether the package is installed, and returns `importStatement`, `docsSnippet`, and `installCommand`.
3. Verify when unsure: Call `view_icon({ name: "<name>" })` to inspect raw SVG markup before placing.
4. Rules: Default to Outline (Filled only for active/selected states). Keep one weight per surface, use `currentColor`, add `aria-hidden="true"` on decorative icons or `aria-label` on icon-only buttons, and never hand-draw SVG paths.
```
