import SectionHeader from '@/components/docs/SectionHeader';
import InstallTabs from '@/components/docs/InstallTabs';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { NuxtIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('//') || trimmed.startsWith('<!--');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const SETUP_CODE = `export default defineNuxtConfig({
  modules: ['reicon-nuxt'],
  reicon: {
    prefix: 'Reicon',
    autoImport: true,
    componentName: 'Reicon',
    defaultSize: 24,
    defaultWeight: 'Outline',
  },
});`;

const AUTO_IMPORT_CODE = `<template>
  <div>
    <ReiconHome />
    <ReiconShieldCheck :size="32" color="#d97757" />
    <ReiconAltArrowDown weight="Filled" />
  </div>
</template>`;

const DYNAMIC_CODE = `<template>
  <div>
    <Reicon name="home" :size="24" weight="Outline" color="currentColor" />
    <Reicon name="alt-arrow-down" weight="Filled" :size="20" />
    <Reicon name="ShieldCheck" :stroke-width="1.5" />
  </div>
</template>`;

const MODULE_OPTIONS = [
  { name: 'prefix', type: 'string', def: "'Reicon'", desc: 'Prefix for auto-imported named icon components' },
  { name: 'autoImport', type: 'boolean', def: 'true', desc: 'Register all 2,707+ named icon components from reicon-vue' },
  { name: 'componentName', type: 'string', def: "'Reicon'", desc: 'Name of the global dynamic icon component' },
  { name: 'defaultSize', type: 'number | string', def: '24', desc: 'Default size exposed in runtimeConfig.public.reicon' },
  { name: 'defaultWeight', type: "'Outline' | 'Filled'", def: "'Outline'", desc: 'Default weight exposed in runtimeConfig.public.reicon' },
];

const COMPONENT_PROPS = [
  { name: 'name', type: 'string', def: 'required', desc: 'Icon name in kebab-case or PascalCase' },
  { name: 'size', type: 'number | string', def: '24', desc: 'Icon width & height' },
  { name: 'weight', type: "'Outline' | 'Filled'", def: "'Outline'", desc: 'Icon style variant' },
  { name: 'color', type: 'string', def: '-', desc: 'Primary stroke/fill color' },
  { name: 'secondaryColor', type: 'string', def: '-', desc: 'Optional secondary icon color' },
  { name: 'strokeWidth', type: 'number | string', def: '-', desc: 'Override stroke width' },
];

export default function NuxtDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="nuxt-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="nuxt-docs"
        title="Nuxt"
        level="h2"
        markdownContent={markdownContent}
        icon={<NuxtIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        Official <strong>Nuxt 3 / Nuxt 4</strong> module for Reicon (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-nuxt</code>) - wrapping{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-vue</code> with zero extra runtime bloat, auto-imported prefixed icon components, and a dynamic{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;Reicon /&gt;</code> component.
      </p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        <li>2,707+ icons across Outline and Filled weights (matching reicon-vue 100%)</li>
        <li>Auto-imported named components with configurable prefix (for example &lt;ReiconHome /&gt;)</li>
        <li>Dynamic &lt;Reicon /&gt; component supporting kebab-case and PascalCase names</li>
        <li>Zero extra runtime dependencies - peer dependencies on nuxt &gt;= 3.0.0 and reicon-vue &gt;= 1.1.0</li>
        <li>SSR-ready - automatically adds reicon-vue to build.transpile</li>
        <li>Full TypeScript declarations included</li>
      </ul>

      <h3 id="nuxt-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Install both <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-nuxt</code> and its peer dependency{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-vue</code>:
      </p>
      <InstallTabs packageName="reicon-nuxt reicon-vue" copiedField={copiedField} onCopy={onCopy} />

      <h3 id="nuxt-setup" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Setup
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Add <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-nuxt</code> to your{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">nuxt.config.ts</code>:
      </p>
      <SyntaxBlock
        title="nuxt.config.ts"
        onCopy={() => onCopy(SETUP_CODE, 'nuxt-setup')}
        copied={copiedField === 'nuxt-setup'}
      >
        {renderCode(SETUP_CODE)}
      </SyntaxBlock>

      <h3 id="nuxt-auto-import" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Auto-Imported Components
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Recommended for optimal tree-shaking. Every icon is auto-imported with your configured prefix:
      </p>
      <SyntaxBlock
        title="app.vue"
        onCopy={() => onCopy(AUTO_IMPORT_CODE, 'nuxt-auto-import')}
        copied={copiedField === 'nuxt-auto-import'}
      >
        {renderCode(AUTO_IMPORT_CODE)}
      </SyntaxBlock>

      <h3 id="nuxt-dynamic" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Dynamic &lt;Reicon /&gt; Component
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Use <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;Reicon /&gt;</code> when icon names come from data or props. If an unknown icon name is passed, it logs a single warning in development and renders nothing instead of throwing.
      </p>
      <SyntaxBlock
        title="DynamicIcon.vue"
        onCopy={() => onCopy(DYNAMIC_CODE, 'nuxt-dynamic')}
        copied={copiedField === 'nuxt-dynamic'}
      >
        {renderCode(DYNAMIC_CODE)}
      </SyntaxBlock>

      <h3 id="nuxt-options" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Module Options
      </h3>
      <div className="overflow-x-auto rounded-[20px] bg-[#1a1a1a] card-inset mb-6">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Option</th>
              <th className="px-4 py-2.5 font-medium">Type</th>
              <th className="px-4 py-2.5 font-medium">Default</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {MODULE_OPTIONS.map((opt) => (
              <tr key={opt.name}>
                <td className="px-4 py-2.5 font-mono text-text-base/80">{opt.name}</td>
                <td className="px-4 py-2.5 font-mono">{opt.type}</td>
                <td className="px-4 py-2.5 font-mono">{opt.def}</td>
                <td className="px-4 py-2.5">{opt.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 id="nuxt-props" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Dynamic Component Props
      </h3>
      <div className="overflow-x-auto rounded-[20px] bg-[#1a1a1a] card-inset mb-4">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Prop</th>
              <th className="px-4 py-2.5 font-medium">Type</th>
              <th className="px-4 py-2.5 font-medium">Default</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {COMPONENT_PROPS.map((p) => (
              <tr key={p.name}>
                <td className="px-4 py-2.5 font-mono text-text-base/80">{p.name}</td>
                <td className="px-4 py-2.5 font-mono">{p.type}</td>
                <td className="px-4 py-2.5 font-mono">{p.def}</td>
                <td className="px-4 py-2.5">{p.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-text-base/60 text-[15px] leading-[1.8]">
        All standard SVG attributes (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">class</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">style</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">aria-*</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">@click</code>, etc.) are forwarded.
      </p>
    </section>
  );
}
