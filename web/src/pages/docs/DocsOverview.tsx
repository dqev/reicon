import { useMemo, useState } from 'react';
import { ArrowRight, Search3 } from 'reicon-react';
import SectionHeader from '@/components/docs/SectionHeader';
import { FrameworkIcon } from '@/components/docs/framework/icons';
import { FRAMEWORKS, type Framework } from '@/components/docs/framework/constants';

type IntegrationCategory = 'all' | 'web' | 'mobile' | 'backend' | 'tools';

interface IntegrationMeta {
  pkg: string;
  desc: string;
  category: Exclude<IntegrationCategory, 'all'>;
}

const INTEGRATION_META: Record<Framework, IntegrationMeta> = {
  vanilla: { pkg: 'reicon', desc: 'Script tag & <re-icon> web component.', category: 'web' },
  react: { pkg: 'reicon-react', desc: 'Tree-shakeable React components.', category: 'web' },
  angular: { pkg: 'reicon-angular', desc: 'Standalone Angular 20+ components.', category: 'web' },
  'react-native': { pkg: 'reicon-react-native', desc: 'Native SVG components for Expo & RN.', category: 'mobile' },
  vue: { pkg: 'reicon-vue', desc: 'Vue 3 components with TypeScript.', category: 'web' },
  nuxt: { pkg: 'reicon-nuxt', desc: 'Auto-imported Nuxt 3 & 4 module.', category: 'web' },
  svelte: { pkg: 'reicon-svelte', desc: 'Components for Svelte 4 & 5.', category: 'web' },
  astro: { pkg: 'reicon-astro', desc: 'Zero-JS Astro icon components.', category: 'web' },
  hono: { pkg: 'reicon-hono', desc: 'Hono JSX for SSR & edge DOM.', category: 'web' },
  solid: { pkg: 'reicon-solid', desc: 'Reactive SolidJS & SolidStart icons.', category: 'web' },
  preact: { pkg: 'reicon-preact', desc: 'Lightweight Preact components.', category: 'web' },
  qwik: { pkg: 'reicon-qwik', desc: 'Resumable Qwik icon components.', category: 'web' },
  sprite: { pkg: 'reicon-sprite', desc: 'Standard <symbol> SVG sprite sheets.', category: 'web' },
  flutter: { pkg: 'reicon_flutter', desc: 'Raw SVG paths for Dart & Flutter.', category: 'mobile' },
  compose: { pkg: 'reicon-compose', desc: 'Native ImageVectors for Kotlin.', category: 'mobile' },
  swift: { pkg: 'reicon-swift', desc: 'SwiftUI Views & Shapes via SPM.', category: 'mobile' },
  laravel: { pkg: 'reicon/reicon-laravel', desc: 'Blade components via Composer.', category: 'backend' },
  rails: { pkg: 'reicon-rails', desc: 'View helpers via RubyGems.', category: 'backend' },
  blazor: { pkg: 'Reicon.Blazor', desc: 'Razor components via NuGet.', category: 'backend' },
  codemod: { pkg: 'reicon-codemod', desc: 'Migrate from Lucide, Heroicons & Feather.', category: 'tools' },
  figma: { pkg: 'Figma plugin', desc: 'Search & drag icons onto canvas.', category: 'tools' },
  vscode: { pkg: 'VS Code ext', desc: 'Insert icon code at your cursor.', category: 'tools' },
  mcp: { pkg: 'reicon-mcp', desc: 'Offline MCP server & CLI for agents.', category: 'tools' },
  svg: { pkg: 'Raw SVGs', desc: 'Download static SVG files directly.', category: 'tools' },
};

const CATEGORIES: ReadonlyArray<{ id: IntegrationCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'backend', label: 'Backend' },
  { id: 'tools', label: 'Tools' },
];

interface DocsOverviewProps {
  vanillaDocs: string;
  switchFramework: (fw: Framework) => void;
}

export default function DocsOverview({ vanillaDocs, switchFramework }: DocsOverviewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<IntegrationCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FRAMEWORKS.filter((fw) => {
      const meta = INTEGRATION_META[fw.id];
      if (category !== 'all' && meta.category !== category) return false;
      if (!q) return true;
      return (
        fw.label.toLowerCase().includes(q) ||
        fw.id.toLowerCase().includes(q) ||
        meta.pkg.toLowerCase().includes(q) ||
        meta.desc.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="flex flex-col gap-9 pb-12">
      {/* Intro */}
      <section id="what-is-reicon" data-section className="scroll-mt-24">
        <div className="[&>h2]:mb-2.5">
          <SectionHeader
            id="what-is-reicon"
            title="Documentation"
            level="h2"
            markdownContent={vanillaDocs}
          />
        </div>
        <p className="text-white/60 text-[15px] leading-[1.65] max-w-[600px] mb-5">
          Reicon is an open-source icon library built on a consistent 24×24 grid in Outline and Filled weights.
          Every package ships tree-shakeable, dependency-free, and MIT licensed.
        </p>

        {/* Compact overview metrics */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: '2,707', label: 'UI icons' },
            { value: String(FRAMEWORKS.length), label: 'Integrations' },
            { value: 'MIT', label: 'License' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-[20px] bg-[#1a1a1a] card-inset px-4 py-3.5 sm:px-5 sm:py-4"
            >
              <div className="font-display text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-white tabular-nums leading-tight">
                {item.value}
              </div>
              <div className="mt-1 text-[12px] text-white/45 leading-none">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Integrations Explorer */}
      <section id="integrations" className="scroll-mt-24">
        <div className="flex flex-col gap-4 mb-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[20px] font-display font-medium text-white tracking-[-0.015em] leading-tight m-0">
                Choose an Integration
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-snug text-white/45 m-0">
                Pick your stack for install steps, usage examples, and props.
              </p>
            </div>
            <span className="hidden sm:inline text-[12px] font-mono text-white/35 tabular-nums shrink-0 leading-none pb-0.5">
              {filtered.length} shown
            </span>
          </div>

          {/* Search + Category filter row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1 min-w-0">
              <Search3
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search React, Vue, Swift, MCP..."
                aria-label="Search integrations"
                className="w-full rounded-full bg-[#1a1a1a] card-inset pl-10 pr-9 py-2.5 text-[13.5px] text-white placeholder:text-white/35 outline-none focus:bg-[#202020] transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                >
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-white/[0.1] text-white'
                        : 'bg-[#1a1a1a] card-inset text-white/50 hover:text-white hover:bg-[#202020]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-[24px] bg-[#1a1a1a] card-inset px-6 py-12 text-center">
            <p className="text-[14px] text-white/55 m-0">
              No integrations match &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 text-[13px] text-[#9B8AFB] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map((fw) => {
              const meta = INTEGRATION_META[fw.id];
              return (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => switchFramework(fw.id)}
                  className="group relative flex flex-col gap-3.5 p-4 sm:p-5 rounded-[20px] bg-[#1a1a1a] hover:bg-[#202020] card-inset text-left transition-all duration-150 ease-out hover:-translate-y-[0.8px] cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center transition-transform duration-150 ease-out group-hover:scale-[1.02]">
                      <FrameworkIcon id={fw.id} size={24} />
                    </div>
                    <ArrowRight
                      size={15}
                      className="text-white/30 group-hover:text-white/80 opacity-0 -translate-x-0.5 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 ease-out shrink-0 mt-1"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[15px] font-medium text-white truncate">
                        {fw.label}
                      </span>
                    </div>
                    <code className="mt-0.5 block text-[11.5px] font-mono text-white/40 truncate">
                      {meta.pkg}
                    </code>
                    <p className="mt-2 text-[13px] leading-[1.45] text-white/55 m-0">
                      {meta.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
