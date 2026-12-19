import { HonoIcon } from '@/components/docs/framework/icons';
import JsxFrameworkDocs, { type JsxFrameworkConfig } from './JsxFrameworkDocs';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

const HONO_CONFIG: JsxFrameworkConfig = {
  id: 'hono-docs',
  title: 'Hono',
  packageName: 'reicon-hono',
  icon: <HonoIcon size={30} />,
  description: (
    <>
      The official Hono JSX package for Reicon. Import handcrafted icons as Hono JSX components with full TypeScript support, tree-shaking, and zero runtime dependencies across{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">hono/jsx</code> SSR and{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">hono/jsx/dom</code>.
    </>
  ),
  capabilities: [
    'Render icons directly inside Hono SSR routes (c.html(...)) and client components',
    'Customize size, color, weight, strokeWidth, and standard SVG attributes via props',
    'Tree-shake unused icons to keep edge and worker bundles minimal',
    'Full TypeScript support with autocompletion',
    'Works on Cloudflare Workers, Bun, Deno, and Node.js',
    'Apply class / className and inline styles directly',
  ],
  installDescription: 'Install the official Hono JSX package using your preferred package manager.',
  usageFileTitle: 'src/index.tsx',
  usageDescription: (
    <>
      Import icons by their PascalCase name from{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-hono</code> inside any Hono JSX route or component.
    </>
  ),
  basicCode: `import { Hono } from 'hono';
import { Home, ShieldCheck, AltArrowDown } from 'reicon-hono';

const app = new Hono();

app.get('/', (c) =>
  c.html(
    <div class="flex items-center gap-3">
      <Home size={24} />
      <ShieldCheck size={32} color="#9B8AFB" />
      <AltArrowDown weight="Filled" />
    </div>
  )
);

export default app;`,
  propsIntro: (
    <>
      Every Hono icon component accepts props to customize appearance alongside standard SVG attributes like{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">class</code>,{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">className</code>, and{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">style</code>.
    </>
  ),
  propsCode: `// Size
<Home size={16} />
<Home size={24} />
<Home size={32} />

// Color
<Heart color="#ef4444" />
<Heart color="rgb(99, 102, 241)" />

// Weight & Stroke Width
<Star />                     // Outline (default)
<Star weight="Filled" />     // Filled
<Home strokeWidth={2} />

// Class
<Home class="text-blue-500 hover:text-blue-600" />`,
  subpathCode: `import Home from 'reicon-hono/icons/Home';
import ShieldCheck from 'reicon-hono/icons/ShieldCheck';`,
  themingCode: `import { Home, ShieldCheck, Heart } from 'reicon-hono';

<div class="flex items-center gap-4 text-gray-700 dark:text-gray-200">
  <Home class="w-6 h-6 hover:text-indigo-500 transition-colors" />
  <ShieldCheck class="w-6 h-6 text-green-500" />
  <Heart class="w-6 h-6 text-rose-500" />
</div>`,
};

export default function HonoDocs({ markdownContent, copiedField, onCopy }: Props) {
  return <JsxFrameworkDocs config={HONO_CONFIG} markdownContent={markdownContent} copiedField={copiedField} onCopy={onCopy} />;
}
