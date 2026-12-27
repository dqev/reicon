import { FaReact } from 'react-icons/fa';
import { IoLogoJavascript } from 'react-icons/io5';
import { VscVscodeInsiders } from 'react-icons/vsc';
import { AngularIcon, AstroIcon, BlazorIcon, CodemodIcon, FigmaIcon, FlutterIcon, ComposeIcon, HonoIcon, LaravelIcon, McpIcon, NuxtIcon, PreactIcon, QwikIcon, RailsIcon, SolidIcon, SpriteIcon, SvelteIcon, SwiftIcon, VueIcon, SvgIcon } from '@/components/docs/framework/icons';
import { AntigravityIcon } from '../home/icons';

export interface PackageItem {
    id: string;
    name: string;
    npmPkg: string;
    description: string;
    icon: React.ReactNode;
    npmUrl?: string;
    sourceUrl: string;
    guideUrl: string;
    version: string;
    registryLabel?: string;
}

export const PACKAGES: PackageItem[] = [
    {
        id: 'vanilla',
        name: 'reicon',
        npmPkg: 'reicon',
        description: 'A Reicon icon library package for web and JavaScript applications.',
        icon: <IoLogoJavascript className="text-yellow-400" size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/vanilla',
        version: 'v1.2.6',
    },
    {
        id: 'file',
        name: 'reicon-file',
        npmPkg: 'reicon-file',
        description: 'Official file-type and tech logo icon package for Reicon. Works in vanilla JS and via CDN web component.',
        icon: <img src="/ui/folder.png" alt="reicon-file" width={48} height={48} className="w-12 h-12 object-contain" />,
        npmUrl: 'https://www.npmjs.com/package/reicon-file',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-file',
        guideUrl: '/docs/vanilla',
        version: 'v1.0.0',
    },
    {
        id: 'react',
        name: 'reicon-react',
        npmPkg: 'reicon-react',
        description: 'A Reicon icon library package for React applications.',
        icon: <FaReact className="text-[#61DAFB]" size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-react',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/react',
        version: 'v1.2.7',
    },
    {
        id: 'angular',
        name: 'reicon-angular',
        npmPkg: 'reicon-angular',
        description: 'Angular 20+ standalone icon components for Reicon. Tree-shakeable, TypeScript-ready, and generated from the shared icon dataset.',
        icon: <AngularIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-angular',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-angular',
        guideUrl: '/docs/angular',
        version: 'v1.0.3',
    },
    {
        id: 'react-native',
        name: 'reicon-react-native',
        npmPkg: 'reicon-react-native',
        description: 'React Native icon components for Reicon. Tree-shakeable, TypeScript-ready. Works with Expo and bare React Native.',
        icon: <FaReact className="text-[#61DAFB]" size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-react-native',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/react-native',
        version: 'v1.1.0',
    },
    {
        id: 'vue',
        name: 'reicon-vue',
        npmPkg: 'reicon-vue',
        description: 'Vue 3 icon components for Reicon. Tree-shakeable, TypeScript-ready, zero config. Works with Nuxt 3.',
        icon: <VueIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-vue',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/vue',
        version: 'v1.2.0',
    },
    {
        id: 'nuxt',
        name: 'reicon-nuxt',
        npmPkg: 'reicon-nuxt',
        description: 'Official Nuxt 3 / Nuxt 4 module for Reicon wrapping reicon-vue with auto-imported icons and a dynamic <Reicon /> component.',
        icon: <NuxtIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-nuxt',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-nuxt',
        guideUrl: '/docs/nuxt',
        version: 'v1.0.0',
    },
    {
        id: 'svelte',
        name: 'reicon-svelte',
        npmPkg: 'reicon-svelte',
        description: 'Svelte icon components for Reicon. Tree-shakeable, TypeScript-ready, zero config. Works with SvelteKit.',
        icon: <SvelteIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-svelte',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/svelte',
        version: 'v1.1.0',
    },
    {
        id: 'astro',
        name: 'reicon-astro',
        npmPkg: 'reicon-astro',
        description: 'Astro components for Reicon. Tree-shakeable, TypeScript-ready, zero config. Works with Astro SSG and SSR.',
        icon: <AstroIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-astro',
        sourceUrl: 'https://github.com/dqev/reicon',
        guideUrl: '/docs/astro',
        version: 'v1.0.2',
    },
    {
        id: 'hono',
        name: 'reicon-hono',
        npmPkg: 'reicon-hono',
        description: 'Hono JSX icon components for Reicon. Tree-shakeable, TypeScript-ready, works in SSR and hono/jsx/dom.',
        icon: <HonoIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-hono',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-hono',
        guideUrl: '/docs/hono',
        version: 'v1.0.0',
    },
    {
        id: 'solid',
        name: 'reicon-solid',
        npmPkg: 'reicon-solid',
        description: 'SolidJS icon components for Reicon. Fine-grained reactive props, tree-shakeable, TypeScript-ready, SSR compatible.',
        icon: <SolidIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-solid',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-solid',
        guideUrl: '/docs/solid',
        version: 'v1.0.0',
    },
    {
        id: 'preact',
        name: 'reicon-preact',
        npmPkg: 'reicon-preact',
        description: 'Preact icon components for Reicon. Lightweight, tree-shakeable, forwardRef & TypeScript-ready.',
        icon: <PreactIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-preact',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-preact',
        guideUrl: '/docs/preact',
        version: 'v1.0.0',
    },
    {
        id: 'qwik',
        name: 'reicon-qwik',
        npmPkg: 'reicon-qwik',
        description: 'Qwik icon components for Reicon. Resumable, tree-shakeable, and TypeScript-ready.',
        icon: <QwikIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-qwik',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-qwik',
        guideUrl: '/docs/qwik',
        version: 'v1.0.0',
    },
    {
        id: 'sprite',
        name: 'reicon-sprite',
        npmPkg: 'reicon-sprite',
        description: 'SVG sprite sheets and CSS helper for Reicon. Works with HTML, HTMX, Rails, Django, and Laravel.',
        icon: <SpriteIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-sprite',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-sprite',
        guideUrl: '/docs/sprite',
        version: 'v1.0.0',
    },
    {
        id: 'laravel',
        name: 'reicon-laravel',
        npmPkg: 'reicon-laravel',
        description: 'Official Laravel Blade components for Reicon. 2,700+ Outline & Filled SVG icons with auto-discovery.',
        icon: <LaravelIcon size={48} />,
        sourceUrl: 'https://github.com/dqev/reicon-laravel',
        guideUrl: '/docs/laravel',
        version: 'v1.0.0',
        registryLabel: 'Composer',
    },
    {
        id: 'rails',
        name: 'reicon-rails',
        npmPkg: 'reicon-rails',
        description: 'Official Ruby on Rails helper for Reicon. 2,700+ Outline & Filled SVG icons with zero extra dependencies.',
        icon: <RailsIcon size={48} />,
        npmUrl: 'https://rubygems.org/gems/reicon-rails',
        sourceUrl: 'https://github.com/dqev/reicon-rails',
        guideUrl: '/docs/rails',
        version: 'v1.0.0',
        registryLabel: 'RubyGems',
    },
    {
        id: 'blazor',
        name: 'Reicon.Blazor',
        npmPkg: 'Reicon.Blazor',
        description: 'Official Razor components for Blazor (.NET 8 & .NET 9). 2,700+ Outline & Filled SVG icons with zero third-party dependencies.',
        icon: <BlazorIcon size={48} />,
        npmUrl: 'https://www.nuget.org/packages/Reicon.Blazor',
        sourceUrl: 'https://github.com/dqev/reicon-blazor',
        guideUrl: '/docs/blazor',
        version: 'v1.0.0',
        registryLabel: 'NuGet',
    },
    {
        id: 'flutter',
        name: 'reicon_flutter',
        npmPkg: 'reicon_flutter',
        description: 'Official Flutter/Dart package for Reicon. 2700+ SVG icons as path strings. Works with flutter_svg.',
        icon: <FlutterIcon size={48} />,
        npmUrl: 'https://pub.dev/packages/reicon_flutter',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-flutter',
        guideUrl: '/docs/flutter',
        version: 'v1.0.1',
        registryLabel: 'pub.dev',
    },
    {
        id: 'compose',
        name: 'reicon-compose',
        npmPkg: 'reicon-compose',
        description: 'Official Jetpack Compose package for Reicon. 2700+ icons as native ImageVectors, zero runtime dependencies.',
        icon: <ComposeIcon size={48} />,
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-compose',
        guideUrl: '/docs/compose',
        version: 'v1.0.0',
        registryLabel: 'Maven',
    },
    {
        id: 'swift',
        name: 'reicon-swift',
        npmPkg: 'reicon-swift',
        description: 'Official Swift & SwiftUI package for Reicon. Native vector shapes for iOS, macOS, tvOS, and watchOS.',
        icon: <SwiftIcon size={48} />,
        sourceUrl: 'https://github.com/dqev/reicon-swift',
        guideUrl: '/docs/swift',
        version: 'v1.0.0',
        registryLabel: 'SPM',
    },
    {
        id: 'mcp',
        name: 'reicon-mcp',
        npmPkg: 'reicon-mcp',
        description: 'MCP server package for Reicon. Search, preview, and insert icons directly from AI assistants, Cursor, Claude, and LLM tools.',
        icon: <McpIcon size={48} />,
        npmUrl: 'https://www.npmjs.com/package/reicon-mcp',
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-mcp',
        guideUrl: '/docs/mcp',
        version: 'v1.2.1',
    },
];

export interface ToolItem {
    id: string;
    name: string;
    version: string;
    description: string;
    icon: React.ReactNode;
    guideUrl: string;
    primaryAction: { label: string; href: string };
    sourceUrl: string;
}

export const TOOLS: ToolItem[] = [
    {
        id: 'figma',
        name: 'reicon-figma',
        version: 'v1.0.0',
        description: 'Integrate Reicon directly into your Figma workspace. Search, customize size/stroke weights, and insert vector shapes into your designs.',
        icon: <FigmaIcon size={48} />,
        guideUrl: '/docs/figma',
        primaryAction: { label: 'Open in Figma', href: 'https://www.figma.com/community/plugin/1652983191908763066' },
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-figma',
    },
    {
        id: 'vscode',
        name: 'reicon-vscode',
        version: 'v1.0.5',
        description: "Browse and insert Reicon icons directly into your HTML, React, Vue, Svelte, or vanilla JS code from your editor's sidebar panel.",
        icon: <VscVscodeInsiders className="text-[#007ACC]" size={48} />,
        guideUrl: '/docs/vscode',
        primaryAction: { label: 'Use', href: 'https://marketplace.visualstudio.com/items?itemName=DevChauhan.reicon' },
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-vscode',
    },
    {
        id: 'codemod',
        name: 'reicon-codemod',
        version: 'v1.0.0',
        description: 'Zero-dependency CLI codemod to migrate React icon imports from lucide-react, @heroicons/react, and react-feather to reicon-react.',
        icon: <CodemodIcon size={48} />,
        guideUrl: '/docs/codemod',
        primaryAction: { label: 'npm', href: 'https://www.npmjs.com/package/reicon-codemod' },
        sourceUrl: 'https://github.com/dqev/reicon/tree/main/packages/reicon-codemod',
    },
    {
        id: 'antigravity',
        name: 'reicon-antigravity',
        version: 'v1.0.0',
        description: 'Reicon extension for Google Antigravity and Open VSX compatible IDEs. Instant icon search and code insertion in your editor.',
        icon: <AntigravityIcon size={44} />,
        guideUrl: '/docs/vscode',
        primaryAction: { label: 'Open VSX', href: 'https://open-vsx.org/extension/dqev/reicon' },
        sourceUrl: 'https://github.com/dqev/reicon',
    },
];

export const SVG_PACKAGE = {
    name: 'reicon-svg',
    guideUrl: '/docs/svg',
    downloadUrl: '/reicon-icons.zip',
    description: 'Download the complete raw vector assets. Includes all Reicon icons in both outline and filled weights in black SVG format, fully compressed.',
    icon: <SvgIcon size={48} />,
};
