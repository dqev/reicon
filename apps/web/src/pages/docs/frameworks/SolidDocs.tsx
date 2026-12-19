import { SolidIcon } from '@/components/docs/framework/icons';
import JsxFrameworkDocs, { type JsxFrameworkConfig } from './JsxFrameworkDocs';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

const SOLID_CONFIG: JsxFrameworkConfig = {
  id: 'solid-docs',
  title: 'SolidJS',
  packageName: 'reicon-solid',
  icon: <SolidIcon size={30} />,
  description:
    'The official SolidJS package for Reicon. Import handcrafted icons as fine-grained reactive Solid components with full TypeScript support, tree-shaking, and SSR compatibility for SolidStart.',
  capabilities: [
    'Render lightweight SolidJS SVG components with reactive size, color, weight, and strokeWidth props',
    'Works seamlessly on both client rendering and Solid SSR (SolidStart / renderToString)',
    'Tree-shake unused icons to keep bundle output minimal',
    'Full TypeScript support with JSX.SvgSVGAttributes<SVGSVGElement>',
    'Apply class / className and inline styles directly',
  ],
  installDescription: 'Install the official SolidJS package using your preferred package manager.',
  usageFileTitle: 'src/App.tsx',
  usageDescription: (
    <>
      Import icons by their PascalCase name from{' '}
      <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-solid</code> inside your Solid components.
    </>
  ),
  basicCode: `import { Home, ShieldCheck, AltArrowDown } from 'reicon-solid';

export default function App() {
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
      Every Solid icon component supports reactive props alongside standard SVG attributes like{' '}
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
  subpathCode: `import Home from 'reicon-solid/icons/Home';
import ShieldCheck from 'reicon-solid/icons/ShieldCheck';`,
  themingCode: `import { Home, ShieldCheck, Heart } from 'reicon-solid';

<div class="flex items-center gap-4 text-gray-700 dark:text-gray-200">
  <Home class="w-6 h-6 hover:text-indigo-500 transition-colors" />
  <ShieldCheck class="w-6 h-6 text-green-500" />
  <Heart class="w-6 h-6 text-rose-500" />
</div>`,
};

export default function SolidDocs({ markdownContent, copiedField, onCopy }: Props) {
  return <JsxFrameworkDocs config={SOLID_CONFIG} markdownContent={markdownContent} copiedField={copiedField} onCopy={onCopy} />;
}
