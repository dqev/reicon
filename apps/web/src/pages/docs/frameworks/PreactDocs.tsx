import { PreactIcon } from '@/components/docs/framework/icons';
import JsxFrameworkDocs, { type JsxFrameworkConfig } from './JsxFrameworkDocs';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

const PREACT_CONFIG: JsxFrameworkConfig = {
  id: 'preact-docs',
  title: 'Preact',
  packageName: 'reicon-preact',
  icon: <PreactIcon size={30} />,
  description:
    'The official Preact package for Reicon. Import handcrafted icons as lightweight Preact components with forwardRef, full TypeScript support, and tree-shaking.',
  capabilities: [
    'Import icons as lightweight Preact 10+ components',
    'Forward ref directly to the underlying <svg> DOM element',
    'Customize size, color, weight, strokeWidth, and SVG attributes via props',
    'Tree-shake unused icons to keep bundle output tiny',
    'Full TypeScript support with JSX.SVGAttributes<SVGSVGElement>',
    'Apply class / className and inline styles directly',
  ],
  installDescription: 'Install the official Preact package using your preferred package manager.',
  usageFileTitle: 'src/App.tsx',
  usageDescription: (
    <>
      Import icons by their PascalCase name from{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-preact</code> inside your Preact components.
    </>
  ),
  basicCode: `import { Home, ShieldCheck, AltArrowDown } from 'reicon-preact';

export function App() {
  return (
    <div class="flex items-center gap-3">
      <Home size={24} />
      <ShieldCheck size={32} color="#9B8AFB" />
      <AltArrowDown weight="Filled" />
    </div>
  );
}`,
  propsIntro: (
    <>
      Every Preact icon component accepts props to customize appearance alongside standard SVG attributes like{' '}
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
  subpathCode: `import Home from 'reicon-preact/icons/Home';
import ShieldCheck from 'reicon-preact/icons/ShieldCheck';`,
  themingCode: `import { Home, ShieldCheck, Heart } from 'reicon-preact';

<div class="flex items-center gap-4 text-gray-700 dark:text-gray-200">
  <Home class="w-6 h-6 hover:text-indigo-500 transition-colors" />
  <ShieldCheck class="w-6 h-6 text-green-500" />
  <Heart class="w-6 h-6 text-rose-500" />
</div>`,
};

export default function PreactDocs({ markdownContent, copiedField, onCopy }: Props) {
  return <JsxFrameworkDocs config={PREACT_CONFIG} markdownContent={markdownContent} copiedField={copiedField} onCopy={onCopy} />;
}
