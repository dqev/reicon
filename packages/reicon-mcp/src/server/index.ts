import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { loadSearchIndex } from '../core/load-index.js';
import { getMcpPredictor } from '../core/predictor.js';
import { handleApplyIcon } from './tools/apply-icon.js';
import { handleDetectFramework } from './tools/detect-framework.js';
import { handleListCategories } from './tools/list-categories.js';
import { handleSearchIcons } from './tools/search-icons.js';
import { handleViewIcon } from './tools/view-icon.js';

const server = new McpServer({
  name: 'reicon-mcp',
  version: '1.2.3',
});

server.tool(
  'search_icons',
  [
    'Search 2,700+ Reicon icons by any keyword, phrase, or semantic description.',
    'Powered by neural vector search and synonym expansion. Understands concepts ("padlock" → lock, "external link" → arrow-up-right, "dashboard" → grid, "appointment" → calendar),',
    'synonyms ("round" → circle, "del" → delete/trash), misspellings ("calandar" → calendar), and multi-word queries ("user circle", "credit card", "volume up").',
    'Returns ranked matches including exact kebab-case name and PascalCase component export.',
    'After getting results, pick the highest-scoring match and call apply_icon directly.',
    'Only call view_icon first if you need to inspect the raw SVG before generating code.',
  ].join(' '),
  {
    query: z.string().describe(
      'Keyword(s), concept, or phrase - e.g. "padlock", "external link", "dashboard", "appointment", "cart", "user circle", "delete". Handles semantic concepts, synonyms, and misspellings.',
    ),
    weight: z
      .enum(['Outline', 'Filled'])
      .optional()
      .describe('Filter by weight. Omit to search both.'),
    limit: z
      .number()
      .int()
      .min(1)
      .max(20)
      .optional()
      .describe('Max results to return. Defaults to 8.'),
  },
  async (args) => {
    const result = await handleSearchIcons(args);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.tool(
  'view_icon',
  [
    'Fetch raw SVG markup and metadata for a specific Reicon icon.',
    'Accepts kebab-case ("trash") or PascalCase ("Trash"). Defaults to Outline weight.',
    'For generating import/docs code, prefer apply_icon instead.',
  ].join(' '),
  {
    name: z.string().describe('Icon name in kebab-case or PascalCase, e.g. "heart", "ArrowRight", "user-circle"'),
    weight: z.enum(['Outline', 'Filled']).optional().describe('Which weight variant to fetch. Defaults to Outline.'),
  },
  async (args) => {
    const result = handleViewIcon({ name: args.name, weight: args.weight ?? 'Outline' });
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.tool(
  'detect_framework',
  [
    'Auto-detect the project framework and matching Reicon package from config files (package.json, composer.json, Gemfile, .csproj, pubspec.yaml, Package.swift, build.gradle, index.html).',
    'Returns framework, packageName, installCommand, whether the Reicon package is already installed, confidence, and evidence.',
    'Or skip calling this directly by passing framework: "auto" to apply_icon.',
  ].join(' '),
  {
    projectDir: z
      .string()
      .optional()
      .describe('Optional project root directory to inspect. Defaults to current working directory.'),
  },
  async (args) => {
    const result = handleDetectFramework(args);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.tool(
  'apply_icon',
  [
    'Generate ready-to-paste import and usage code for a Reicon icon.',
    'Returns importStatement, docsSnippet, packageName, and installCommand.',
    'Pass framework: "auto" (default) to auto-detect the project stack and check whether the Reicon package is already installed.',
    'Accepts kebab-case ("trash") or PascalCase ("Trash"). Weight defaults to Outline.',
    'Always call search_icons first to confirm the icon name exists.',
  ].join(' '),
  {
    name: z.string().describe('Icon name in kebab-case or PascalCase, e.g. "heart" or "Heart"'),
    weight: z.enum(['Outline', 'Filled']).optional().describe('Icon weight variant. Defaults to Outline.'),
    framework: z
      .enum([
        'auto',
        'react',
        'react-native',
        'vue',
        'nuxt',
        'svelte',
        'angular',
        'astro',
        'hono',
        'solid',
        'preact',
        'qwik',
        'sprite',
        'vanilla',
        'html',
        'svg',
        'flutter',
        'compose',
        'swift',
        'laravel',
        'rails',
        'blazor',
      ])
      .optional()
      .describe('Target framework or "auto" to detect from project files. Defaults to "auto".'),
    projectDir: z
      .string()
      .optional()
      .describe('Optional project root directory when framework is "auto". Defaults to current working directory.'),
    size: z
      .number()
      .int()
      .min(8)
      .max(256)
      .optional()
      .describe('Icon size in pixels. Defaults to 24.'),
    color: z
      .string()
      .optional()
      .describe('CSS color value, e.g. "#ef4444" or "currentColor". Defaults to currentColor.'),
    componentName: z
      .string()
      .optional()
      .describe('Optional override (discouraged — use default PascalCase export).'),
  },
  async (args) => {
    const result = handleApplyIcon({
      ...args,
      weight: args.weight ?? 'Outline',
      framework: args.framework ?? 'auto',
    });
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

server.tool(
  'list_categories',
  [
    'List all icon categories available in the Reicon dataset.',
    'Use this to explore what types of icons exist before searching.',
    'Each category can be used as a search keyword with search_icons.',
  ].join(' '),
  {},
  async () => {
    const result = handleListCategories();
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Pre-warm the lightweight 311 KB search index and neural model in the background
  setImmediate(() => {
    try { loadSearchIndex(); } catch {}
    void getMcpPredictor();
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
