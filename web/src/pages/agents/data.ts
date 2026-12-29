export const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["reicon-mcp"]
    }
  }
}`;

export const CODEMOD_QUICK_CODE = `# Preview changes safely (dry-run default)
npx reicon-codemod ./src

# Apply verified rewrites in place
npx reicon-codemod ./src --write

# Target one source library
npx reicon-codemod ./src --from lucide --write`;

export interface AgentStory {
  title: string;
  description: string;
  image: string;
  alt: string;
  chips?: string[];
  link?: { label: string; to: string; external?: boolean };
  reverse?: boolean;
}

export const AGENT_STORIES: AgentStory[] = [
  {
    title: 'Connect once. Works everywhere.',
    description:
      'One stdio MCP server plugs Reicon directly into Claude Code, OpenAI Codex, Antigravity, Windsurf, and VS Code. No account, no API key, and zero external network calls.',
    image: '/agent-cards/mcp-hub.webp',
    alt: 'Claude, Antigravity, OpenAI, and VS Code connected to Reicon MCP',
    chips: ['npx reicon-mcp', 'MIT licensed', 'Zero config'],
    link: { label: 'MCP setup docs', to: '/docs/mcp' },
  },
  {
    title: 'Search by intent, never guess names.',
    description:
      'A bundled vector index searches 2,700+ Outline and Filled icons locally in under 1 ms. Typos and synonyms resolve cleanly so your agent never invents missing exports.',
    image: '/agent-cards/agent-chat.webp',
    alt: 'Agent chat searching billing and settings icons in Outline and Filled weights',
    chips: ['search_icons', 'view_icon', 'apply_icon', 'list_categories'],
    reverse: true,
  },
  {
    title: 'Inspect SVG, weights, and metadata.',
    description:
      'Every response includes verified 24×24 geometry, Outline and Filled variants, category tags, and MIT license metadata - ready for components or scripted --file --marker CI edits.',
    image: '/agent-cards/tool-call.webp',
    alt: 'reicon-mcp tool call returning Outline and Filled icon variants and JSON metadata',
    chips: ['24×24 grid', 'Outline & Filled', 'CLI + MCP'],
    link: { label: 'Inspect server-card.json', to: '/.well-known/mcp/server-card.json', external: true },
  },
  {
    title: 'Exact imports for your stack.',
    description:
      'Generate tree-shakeable snippets for React, Vue, Nuxt, Svelte, Angular, Astro, Hono, SolidJS, Preact, Qwik, React Native, Flutter, Compose, SwiftUI, Laravel, Rails, Blazor, and SVG Sprite.',
    image: '/agent-cards/agent-clients.webp',
    alt: 'Coding agents including Claude Code, OpenAI Codex, Antigravity, VS Code, and v0 using Reicon icons in icons.tsx',
    chips: ['React', 'Vue', 'Svelte', 'SwiftUI', 'Laravel', 'Rails'],
    link: { label: 'Browse all packages', to: '/packages' },
    reverse: true,
  },
  {
    title: 'Auto-detects your framework.',
    description:
      'Inspects package.json, composer.json, Gemfile, .csproj, pubspec.yaml, Package.swift, and Gradle files in under 1 ms - then returns the exact package, install command, and installed status automatically.',
    image: '/agent-cards/framework-detect.webp',
    alt: 'Reicon auto-detecting frameworks including React, Vue, Svelte, Astro, Angular, Nuxt, SolidJS, Laravel, Flutter, and SwiftUI',
    chips: ['detect_framework', 'framework: "auto"', 'npx reicon-mcp detect'],
    link: { label: 'MCP setup docs', to: '/docs/mcp' },
  },
];

export const DISCOVERY_LINKS = [
  { label: 'llms.txt', href: '/llms.txt' },
  { label: 'llms-full.txt', href: '/llms-full.txt' },
  { label: 'llms-icons.txt', href: '/llms-icons.txt' },
  { label: 'SKILL.md', href: '/.well-known/agent-skills/reicon-icon-integration/SKILL.md' },
  { label: 'server-card.json', href: '/.well-known/mcp/server-card.json' },
];

export const MIGRATION_STATS = [
  { pkg: 'lucide-react', count: '295', note: 'Outline imports' },
  { pkg: '@heroicons/react', count: '185 + 185', note: 'Outline & Solid' },
  { pkg: 'react-feather', count: '206', note: 'Outline imports' },
];

export const AGENT_FAQS = [
  {
    id: 'no-guessing',
    question: 'How do I stop agents from hallucinating icon names?',
    answer:
      'Connect reicon-mcp and paste PROMPT.md into CLAUDE.md, AGENTS.md, or .cursorrules. Agents search 2,700+ icons via search_icons before importing anything, and pick exact PascalCase exports.',
  },
  {
    id: 'migration',
    question: 'Which libraries can reicon-codemod migrate?',
    answer:
      'It migrates lucide-react (295 icons), @heroicons/react 24/20 Outline & Solid (185 + 185, adding weight="Filled" for solid), and react-feather (206 icons) to reicon-react. Dry-run is the default and unmapped imports remain untouched.',
  },
  {
    id: 'offline',
    question: 'Does MCP search need an API key or network access?',
    answer:
      'No. Both the search index and semantic vector weights are bundled locally at build time and run offline in Node.js in under 1 ms.',
  },
  {
    id: 'discovery',
    question: 'What machine-readable files does reicon.dev publish?',
    answer:
      'Agents can automatically discover /llms.txt, /llms-full.txt, /llms-icons.txt, /.well-known/mcp/server-card.json, /.well-known/mcp.json, and /.well-known/agent-skills/reicon-icon-integration/SKILL.md.',
  },
];
