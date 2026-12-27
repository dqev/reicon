import { Framework } from './constants';

export function getFrameworkSectionId(framework: Framework): string {
  switch (framework) {
    case 'react': return 'react-docs';
    case 'angular': return 'angular-docs';
    case 'react-native': return 'react-native-docs';
    case 'vue': return 'vue-docs';
    case 'nuxt': return 'nuxt-docs';
    case 'svelte': return 'svelte-docs';
    case 'astro': return 'astro-docs';
    case 'hono': return 'hono-docs';
    case 'solid': return 'solid-docs';
    case 'preact': return 'preact-docs';
    case 'qwik': return 'qwik-docs';
    case 'flutter': return 'flutter-docs';
    case 'compose': return 'compose-docs';
    case 'swift': return 'swift-docs';
    case 'laravel': return 'laravel-docs';
    case 'rails': return 'rails-docs';
    case 'blazor': return 'blazor-docs';
    case 'codemod': return 'codemod-docs';
    case 'figma': return 'figma';
    case 'vscode': return 'vscode';
    case 'mcp': return 'mcp';
    case 'sprite': return 'sprite-docs';
    case 'svg': return 'svg-docs';
    default: return 'cdn';
  }
}

export function getFrameworkLabel(framework: Framework): string {
  switch (framework) {
    case 'react': return 'React';
    case 'angular': return 'Angular';
    case 'react-native': return 'Native';
    case 'vue': return 'Vue';
    case 'nuxt': return 'Nuxt';
    case 'svelte': return 'Svelte';
    case 'astro': return 'Astro';
    case 'hono': return 'Hono';
    case 'solid': return 'Solid';
    case 'preact': return 'Preact';
    case 'qwik': return 'Qwik';
    case 'flutter': return 'Flutter';
    case 'compose': return 'Compose';
    case 'swift': return 'Swift';
    case 'laravel': return 'Laravel';
    case 'rails': return 'Rails';
    case 'blazor': return 'Blazor';
    case 'codemod': return 'Codemod';
    case 'figma': return 'Figma';
    case 'vscode': return 'VSCode';
    case 'mcp': return 'MCP';
    case 'sprite': return 'Sprite';
    case 'svg': return 'SVGs';
    default: return 'Vanilla';
  }
}

export function isStandaloneFramework(framework: Framework): boolean {
  return framework === 'flutter' || framework === 'compose' || framework === 'swift' || framework === 'laravel' || framework === 'rails' || framework === 'blazor' || framework === 'nuxt' || framework === 'codemod' || framework === 'sprite' || framework === 'figma' || framework === 'vscode' || framework === 'mcp' || framework === 'svg';
}

const MCP_ON_THIS_PAGE = [
  { id: 'mcp', label: 'MCP' },
  { id: 'mcp-installation', label: 'Installation' },
  { id: 'mcp-configuration', label: 'MCP Configuration' },
  { id: 'mcp-agent-workflow', label: 'Agent Workflow' },
  { id: 'mcp-tools-reference', label: 'Tools Reference' },
  { id: 'mcp-cli', label: 'CLI Docs' },
  { id: 'mcp-file-insertion', label: 'Scripted File Insertion' },
  { id: 'mcp-offline-operation', label: 'Offline Operation' },
] as const;

const VSCODE_ON_THIS_PAGE = [
  { id: 'vscode', label: 'VSCode' },
  { id: 'vscode-installation', label: 'Installation' },
  { id: 'vscode-workflow', label: 'Workflow & Sidebar' },
  { id: 'vscode-snippets', label: 'Snippet Formats' },
  { id: 'vscode-antigravity', label: 'Antigravity IDE' },
  { id: 'vscode-shortcuts', label: 'Shortcuts & Config' },
] as const;

const FIGMA_ON_THIS_PAGE = [
  { id: 'figma', label: 'Figma' },
  { id: 'figma-installation', label: 'Installation' },
  { id: 'figma-workflow', label: 'Workflow & Guide' },
  { id: 'figma-variants', label: 'Variants & Weights' },
  { id: 'figma-tokens', label: 'Design Tokens' },
  { id: 'figma-shortcuts', label: 'Shortcuts & Tips' },
] as const;

const SVG_ON_THIS_PAGE = [
  { id: 'svg-docs', label: 'SVGs' },
  { id: 'svg-download', label: 'Download ZIP' },
  { id: 'svg-cdn', label: 'CDN & Direct URLs' },
  { id: 'svg-embedding', label: 'Embedding in HTML' },
  { id: 'svg-sprites', label: 'SVG Sprites & Use' },
  { id: 'svg-styling', label: 'Dynamic CSS Styling' },
  { id: 'svg-optimization', label: 'SVGO Optimization' },
] as const;

const COMPOSE_ON_THIS_PAGE = [
  { id: 'compose-docs', label: 'Compose' },
  { id: 'compose-installation', label: 'Installation' },
  { id: 'compose-usage', label: 'Basic Usage' },
  { id: 'compose-tint', label: 'Tint & Weight' },
  { id: 'compose-complete', label: 'Full Composable Example' },
] as const;

const FLUTTER_ON_THIS_PAGE = [
  { id: 'flutter-docs', label: 'Flutter' },
  { id: 'flutter-installation', label: 'Installation' },
  { id: 'flutter-usage', label: 'Basic Usage' },
  { id: 'flutter-svg', label: 'Flutter + flutter_svg' },
  { id: 'flutter-runtime', label: 'Runtime Lookup' },
  { id: 'flutter-complete', label: 'Full Widget Example' },
] as const;

const SWIFT_ON_THIS_PAGE = [
  { id: 'swift-docs', label: 'Swift' },
  { id: 'swift-installation', label: 'Installation' },
  { id: 'swift-usage', label: 'Basic Usage' },
  { id: 'swift-customize', label: 'Size, Weight & Color' },
  { id: 'swift-lookup', label: 'Lookup by Name' },
  { id: 'swift-complete', label: 'Full View Example' },
] as const;

const SPRITE_ON_THIS_PAGE = [
  { id: 'sprite-docs', label: 'Sprite' },
  { id: 'sprite-installation', label: 'Installation' },
  { id: 'sprite-files', label: 'Included Files' },
  { id: 'sprite-usage', label: 'Basic Usage' },
  { id: 'sprite-styling', label: 'Sizing & CSS Helper' },
  { id: 'sprite-cli', label: 'Tiny Subset CLI' },
  { id: 'sprite-single-weight', label: 'Single-Weight Sprites' },
  { id: 'sprite-typescript', label: 'TypeScript Types' },
] as const;

const LARAVEL_ON_THIS_PAGE = [
  { id: 'laravel-docs', label: 'Laravel' },
  { id: 'laravel-installation', label: 'Installation' },
  { id: 'laravel-usage', label: 'Basic Usage' },
  { id: 'laravel-props', label: 'Props & Attributes' },
  { id: 'laravel-styling', label: 'Styling with Tailwind CSS' },
  { id: 'laravel-publish', label: 'Publish Raw SVGs' },
] as const;

const NUXT_ON_THIS_PAGE = [
  { id: 'nuxt-docs', label: 'Nuxt' },
  { id: 'nuxt-installation', label: 'Installation' },
  { id: 'nuxt-setup', label: 'Setup' },
  { id: 'nuxt-auto-import', label: 'Auto-Imported Components' },
  { id: 'nuxt-dynamic', label: 'Dynamic Component' },
  { id: 'nuxt-options', label: 'Module Options' },
  { id: 'nuxt-props', label: 'Component Props' },
] as const;

const RAILS_ON_THIS_PAGE = [
  { id: 'rails-docs', label: 'Rails' },
  { id: 'rails-installation', label: 'Installation' },
  { id: 'rails-usage', label: 'Basic Usage' },
  { id: 'rails-options', label: 'Helper Options' },
  { id: 'rails-standalone', label: 'Standalone Ruby Usage' },
  { id: 'rails-security', label: 'Security Guarantees' },
] as const;

const BLAZOR_ON_THIS_PAGE = [
  { id: 'blazor-docs', label: 'Blazor' },
  { id: 'blazor-installation', label: 'Installation' },
  { id: 'blazor-usage', label: 'Basic Usage' },
  { id: 'blazor-parameters', label: 'Parameters' },
  { id: 'blazor-lookup', label: 'Programmatic Lookup' },
] as const;

const CODEMOD_ON_THIS_PAGE = [
  { id: 'codemod-docs', label: 'Codemod' },
  { id: 'codemod-sources', label: 'Supported Sources' },
  { id: 'codemod-usage', label: 'Quick Start' },
  { id: 'codemod-options', label: 'CLI Options' },
  { id: 'codemod-safety', label: 'Safety Guarantees' },
] as const;

export function getOnThisPageSections(framework: Framework): { id: string; label: string }[] {
  if (framework === 'mcp') return [...MCP_ON_THIS_PAGE];
  if (framework === 'vscode') return [...VSCODE_ON_THIS_PAGE];
  if (framework === 'figma') return [...FIGMA_ON_THIS_PAGE];
  if (framework === 'svg') return [...SVG_ON_THIS_PAGE];
  if (framework === 'sprite') return [...SPRITE_ON_THIS_PAGE];
  if (framework === 'flutter') return [...FLUTTER_ON_THIS_PAGE];
  if (framework === 'compose') return [...COMPOSE_ON_THIS_PAGE];
  if (framework === 'swift') return [...SWIFT_ON_THIS_PAGE];
  if (framework === 'laravel') return [...LARAVEL_ON_THIS_PAGE];
  if (framework === 'nuxt') return [...NUXT_ON_THIS_PAGE];
  if (framework === 'rails') return [...RAILS_ON_THIS_PAGE];
  if (framework === 'blazor') return [...BLAZOR_ON_THIS_PAGE];
  if (framework === 'codemod') return [...CODEMOD_ON_THIS_PAGE];

  const frameworkEntry = {
    id: getFrameworkSectionId(framework),
    label: getFrameworkLabel(framework),
  };

  if (isStandaloneFramework(framework)) return [frameworkEntry];

  return [
    frameworkEntry,
    { id: 'props', label: 'Props' },
    { id: 'weights', label: 'Icon Weights' },
    { id: 'styling', label: 'Styling & Color' },
    { id: 'accessibility', label: 'Accessibility' },
    { id: 'performance', label: 'Performance' },
    { id: 'typescript', label: 'TypeScript' },
    { id: 'troubleshooting', label: 'Troubleshooting' },
  ];
}
