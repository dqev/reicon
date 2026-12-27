import { QwikIcon } from '@/components/docs/framework/icons';
import JsxFrameworkDocs, { type JsxFrameworkConfig } from './JsxFrameworkDocs';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

const QWIK_CONFIG: JsxFrameworkConfig = {
  id: 'qwik-docs',
  title: 'Qwik',
  packageName: 'reicon-qwik',
  icon: <QwikIcon size={30} />,
  description: (
    <>
      The official Qwik package for Reicon. Import 2,707+ handcrafted icons as lightweight Qwik components with full TypeScript support, tree-shaking, and zero runtime dependencies. Requires{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">@builder.io/qwik &gt;= 1.0.0</code>.
    </>
  ),
  capabilities: [
    'Render icons directly inside Qwik component$ definitions',
    'Customize size, color, secondaryColor, weight, strokeWidth, and SVG attributes via props',
    'Tree-shake unused icons to keep resumable bundles minimal',
    'Full TypeScript support with QwikIntrinsicElements["svg"]',
    'Supports both class and className aliases',
    'Zero external runtime dependencies',
  ],
  installDescription: 'Install the official Qwik package using your preferred package manager.',
  usageFileTitle: 'src/app.tsx',
  usageDescription: (
    <>
      Import icons by their PascalCase name from{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-qwik</code> inside any Qwik component.
    </>
  ),
  basicCode: `import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex items-center gap-3">
    <Home size={24} color="#9B8AFB" />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} class="text-pink-500" />
  </div>
));`,
  propsIntro: (
    <>
      Every Qwik icon component accepts props to customize appearance alongside standard SVG attributes like{' '}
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
  subpathCode: `import Home from 'reicon-qwik/icons/Home';
import ShieldCheck from 'reicon-qwik/icons/ShieldCheck';`,
  themingCode: `import { Home, ShieldCheck, Heart } from 'reicon-qwik';

<div class="flex items-center gap-4 text-gray-700 dark:text-gray-200">
  <Home class="w-6 h-6 hover:text-indigo-500 transition-colors" />
  <ShieldCheck class="w-6 h-6 text-green-500" />
  <Heart class="w-6 h-6 text-rose-500" />
</div>`,
};

export default function QwikDocs({ markdownContent, copiedField, onCopy }: Props) {
  return <JsxFrameworkDocs config={QWIK_CONFIG} markdownContent={markdownContent} copiedField={copiedField} onCopy={onCopy} />;
}
