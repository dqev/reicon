import { Link } from 'react-router-dom';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import type { BlogPostFaq } from '@/data/blog-posts';

interface PostProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
  faq?: BlogPostFaq[];
}

const REACT_INSTALL = `npm install reicon-react`;

const REACT_USAGE = `import { Home, Search3, ShieldCheck, Heart } from 'reicon-react';

export function NavActions() {
  return (
    <div className="flex items-center gap-4">
      <Home size={20} />
      <Search3 size={20} />
      <ShieldCheck size={20} weight="Filled" />
      <Heart size={20} className="text-zinc-400" />
    </div>
  );
}`;

const NUXT_CODE = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['reicon-nuxt'],
  reicon: {
    prefix: 'Reicon',
    autoImport: true,
    defaultSize: 24,
    defaultWeight: 'Outline',
  },
});`;

const QWIK_CODE = `import { component$ } from '@builder.io/qwik';
import { Home, Search3, Heart } from 'reicon-qwik';

export default component$(() => (
  <div class="flex items-center gap-3">
    <Home size={24} />
    <Search3 size={20} weight="Filled" />
    <Heart size={24} />
  </div>
));`;

const SPRITE_CODE = `<link rel="stylesheet" href="node_modules/reicon-sprite/reicon.css" />

<svg class="reicon" aria-hidden="true">
  <use href="/reicon.svg#reicon-home"></use>
</svg>

<svg class="reicon reicon-lg" aria-hidden="true">
  <use href="/reicon.svg#reicon-heart-filled"></use>
</svg>`;

const SWIFT_CODE = `import SwiftUI
import Reicon

struct ExampleView: View {
    var body: some View {
        HStack(spacing: 16) {
            ReiconIcon(Reicon.home, size: 24, weight: .outline, color: .accentColor)
            Reicon.search3.view(size: 24, weight: .filled)
            ReiconShape(icon: Reicon.heart, weight: .filled)
                .fill(.pink)
                .frame(width: 24, height: 24)
        }
    }
}`;

const LARAVEL_CODE = `composer require reicon/reicon-laravel

{{-- Blade dynamic or shorthand component --}}
<x-reicon name="home" size="24" />
<x-reicon::shield-check size="20" class="text-emerald-500" />
<x-reicon::heart-filled size="20" />`;

const RAILS_CODE = `# Gemfile
gem "reicon-rails"

<%# ERB view helper %>
<%= reicon("home") %>
<%= reicon("heart", weight: :filled, size: 20, class: "inline-block") %>`;

const BLAZOR_CODE = `dotnet add package Reicon.Blazor

@using Reicon.Blazor

<ReiconIcon Name="home" />
<ReiconIcon Name="heart" Weight="ReiconWeight.Filled" Size="20" />`;

const CODEMOD_CODE = `# Preview changes safely (dry-run default)
npx reicon-codemod ./src

# Rewrite imports in place
npx reicon-codemod ./src --write

# Target a single icon library
npx reicon-codemod ./src --from lucide --write`;

const FRAMEWORK_MATRIX: ReadonlyArray<{
  stack: string;
  pkg: string;
  install: string;
  href: string;
}> = [
  { stack: 'React / Next.js', pkg: 'reicon-react', install: 'npm i reicon-react', href: '/docs/react' },
  { stack: 'Vue 3', pkg: 'reicon-vue', install: 'npm i reicon-vue', href: '/docs/vue' },
  { stack: 'Nuxt 3 / 4', pkg: 'reicon-nuxt', install: 'npm i reicon-nuxt reicon-vue', href: '/docs/nuxt' },
  { stack: 'Svelte / SvelteKit', pkg: 'reicon-svelte', install: 'npm i reicon-svelte', href: '/docs/svelte' },
  { stack: 'Angular 20+', pkg: 'reicon-angular', install: 'npm i reicon-angular', href: '/docs/angular' },
  { stack: 'Astro', pkg: 'reicon-astro', install: 'npm i reicon-astro', href: '/docs/astro' },
  { stack: 'Hono JSX', pkg: 'reicon-hono', install: 'npm i reicon-hono', href: '/docs/hono' },
  { stack: 'SolidJS', pkg: 'reicon-solid', install: 'npm i reicon-solid', href: '/docs/solid' },
  { stack: 'Preact', pkg: 'reicon-preact', install: 'npm i reicon-preact', href: '/docs/preact' },
  { stack: 'Qwik', pkg: 'reicon-qwik', install: 'npm i reicon-qwik', href: '/docs/qwik' },
  { stack: 'SVG Sprite', pkg: 'reicon-sprite', install: 'npm i reicon-sprite', href: '/docs/sprite' },
  { stack: 'Vanilla JS / CDN', pkg: 'reicon', install: 'npm i reicon', href: '/docs/vanilla' },
  { stack: 'React Native / Expo', pkg: 'reicon-react-native', install: 'npm i reicon-react-native', href: '/docs/react-native' },
  { stack: 'Flutter / Dart', pkg: 'reicon_flutter', install: 'flutter pub add reicon_flutter', href: '/docs/flutter' },
  { stack: 'Jetpack Compose', pkg: 'reicon-compose', install: 'Gradle / Maven', href: '/docs/compose' },
  { stack: 'Swift / SwiftUI', pkg: 'reicon-swift', install: 'SwiftPM', href: '/docs/swift' },
  { stack: 'Laravel Blade', pkg: 'reicon/reicon-laravel', install: 'composer require reicon/reicon-laravel', href: '/docs/laravel' },
  { stack: 'Ruby on Rails', pkg: 'reicon-rails', install: 'gem "reicon-rails"', href: '/docs/rails' },
  { stack: 'Blazor (.NET 8/9)', pkg: 'Reicon.Blazor', install: 'dotnet add package Reicon.Blazor', href: '/docs/blazor' },
  { stack: 'Codemod CLI', pkg: 'reicon-codemod', install: 'npx reicon-codemod ./src', href: '/docs/codemod' },
  { stack: 'MCP Server', pkg: 'reicon-mcp', install: 'npx reicon-mcp', href: '/docs/mcp' },
];

export default function BestIconLibrary2027Post({ copiedKey, onCopy, faq }: PostProps) {
  return (
    <>
      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          What makes a great UI icon library in 2027
        </h2>
        <p className="mb-4">
          Choosing an icon library used to come down to picking whichever React package had the most GitHub stars. In 2027, frontend and product teams ship across more runtimes at once — React, Nuxt, Qwik, edge SSR with Hono, native SwiftUI apps, server-rendered Laravel or Rails dashboards, and AI coding agents editing components directly.
        </p>
        <p className="mb-4">
          An icon library that holds up in production needs five things out of the box:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-[#b5b5b5]">
          <li>
            <strong className="text-[#ededed] font-medium">Consistent optical geometry.</strong> Every icon drawn on a unified 24×24 grid with both Outline and Filled weights so active states and navigation bars stay visually balanced.
          </li>
          <li>
            <strong className="text-[#ededed] font-medium">Zero runtime bloat.</strong> Strict ES module tree-shaking and zero transitive dependencies so importing four icons ships only those four SVG paths.
          </li>
          <li>
            <strong className="text-[#ededed] font-medium">True multi-stack parity.</strong> The exact same icon names across web, mobile, and backend templates instead of mixing three mismatched packs across repositories.
          </li>
          <li>
            <strong className="text-[#ededed] font-medium">Agent-ready discovery.</strong> Local, offline search via MCP so Cursor, Claude Code, Codex, and Windsurf pick verified export names instead of hallucinating imports.
          </li>
          <li>
            <strong className="text-[#ededed] font-medium">Clean licensing and migration.</strong> MIT license for personal and commercial software, plus automated codemods so switching takes minutes instead of days.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Reicon for React and Next.js
        </h2>
        <p className="mb-4">
          For React teams, <code className="text-[#ededed] text-[13px] font-mono">reicon-react</code> provides 2,707 icons (5,334 Outline and Filled SVGs) as tree-shakeable TypeScript components. Props cover <code className="text-[#ededed] text-[13px] font-mono">size</code>, <code className="text-[#ededed] text-[13px] font-mono">color</code>, <code className="text-[#ededed] text-[13px] font-mono">weight</code>, <code className="text-[#ededed] text-[13px] font-mono">strokeWidth</code>, and standard SVG attributes — with no provider or global CSS required.
        </p>

        <SyntaxBlock
          title="Install"
          onCopy={() => onCopy(REACT_INSTALL, 'react-install')}
          copied={copiedKey === 'react-install'}
        >
          {REACT_INSTALL}
        </SyntaxBlock>

        <div className="mt-4">
          <SyntaxBlock
            title="NavActions.tsx"
            onCopy={() => onCopy(REACT_USAGE, 'react-usage')}
            copied={copiedKey === 'react-usage'}
          >
            {REACT_USAGE}
          </SyntaxBlock>
        </div>

        <p className="mt-4">
          See the <Link to="/docs/react" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">React docs</Link> for full prop references, accessibility patterns, and Next.js App Router guidance.
        </p>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          New web and edge frameworks: Nuxt, Qwik, SolidJS, Preact, Hono &amp; Sprites
        </h2>
        <p className="mb-4">
          Not every web app runs React. The latest Reicon expansion adds official packages built from the exact same icon dataset for modern meta-frameworks, edge SSR runtimes, and static HTML stacks:
        </p>

        <h3 className="text-[16px] font-medium text-[#ededed] mt-6 mb-2">
          Nuxt 3 and Nuxt 4 (<code className="font-mono text-[13.5px] text-white/80">reicon-nuxt</code>)
        </h3>
        <p className="mb-3">
          Wraps <code className="text-[#ededed] text-[13px] font-mono">reicon-vue</code> with automatic component imports (<code className="text-[#ededed] text-[13px] font-mono">&lt;ReiconHome /&gt;</code>) and a dynamic <code className="text-[#ededed] text-[13px] font-mono">&lt;Reicon /&gt;</code> component configured right in <code className="text-[#ededed] text-[13px] font-mono">nuxt.config.ts</code>.
        </p>
        <SyntaxBlock
          title="nuxt.config.ts"
          onCopy={() => onCopy(NUXT_CODE, 'nuxt-code')}
          copied={copiedKey === 'nuxt-code'}
        >
          {NUXT_CODE}
        </SyntaxBlock>

        <h3 className="text-[16px] font-medium text-[#ededed] mt-7 mb-2">
          Qwik (<code className="font-mono text-[13.5px] text-white/80">reicon-qwik</code>)
        </h3>
        <p className="mb-3">
          Lightweight Qwik components compatible with resumable <code className="text-[#ededed] text-[13px] font-mono">component$</code> bundles, supporting both <code className="text-[#ededed] text-[13px] font-mono">class</code> and <code className="text-[#ededed] text-[13px] font-mono">className</code> props plus full <code className="text-[#ededed] text-[13px] font-mono">QwikIntrinsicElements[&quot;svg&quot;]</code> typing.
        </p>
        <SyntaxBlock
          title="src/app.tsx"
          onCopy={() => onCopy(QWIK_CODE, 'qwik-code')}
          copied={copiedKey === 'qwik-code'}
        >
          {QWIK_CODE}
        </SyntaxBlock>

        <h3 className="text-[16px] font-medium text-[#ededed] mt-7 mb-2">
          Hono, SolidJS, Preact, and SVG Sprites
        </h3>
        <p className="mb-3">
          <Link to="/docs/hono" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-hono</Link> targets SSR and <code className="text-[#ededed] text-[13px] font-mono">hono/jsx/dom</code> on Cloudflare Workers and edge runtimes. <Link to="/docs/solid" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-solid</Link> supports fine-grained reactive SolidJS and SolidStart apps. <Link to="/docs/preact" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-preact</Link> brings compact <code className="text-[#ededed] text-[13px] font-mono">forwardRef</code> components to Preact.
        </p>
        <p className="mb-3">
          For HTMX, static HTML, Django, or zero-JS builds, <Link to="/docs/sprite" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-sprite</Link> ships standard <code className="text-[#ededed] text-[13px] font-mono">&lt;symbol&gt;</code> sprite sheets, a small CSS helper, and a zero-dependency subset CLI so you only ship the exact icons your site uses.
        </p>
        <SyntaxBlock
          title="index.html"
          onCopy={() => onCopy(SPRITE_CODE, 'sprite-code')}
          copied={copiedKey === 'sprite-code'}
        >
          {SPRITE_CODE}
        </SyntaxBlock>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Native mobile: SwiftUI joins Flutter, Compose, and React Native
        </h2>
        <p className="mb-4">
          Alongside <Link to="/docs/react-native" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-react-native</Link>, <Link to="/docs/flutter" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon_flutter</Link>, and <Link to="/docs/compose" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-compose</Link>, Reicon now ships <Link to="/docs/swift" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-swift</Link> via Swift Package Manager.
        </p>
        <p className="mb-3">
          It includes a pure-Swift SVG path parser and native <code className="text-[#ededed] text-[13px] font-mono">ReiconIcon</code> / <code className="text-[#ededed] text-[13px] font-mono">ReiconShape</code> SwiftUI views for iOS, macOS, tvOS, and watchOS — no asset catalog exports or third-party dependencies needed.
        </p>
        <SyntaxBlock
          title="ExampleView.swift"
          onCopy={() => onCopy(SWIFT_CODE, 'swift-code')}
          copied={copiedKey === 'swift-code'}
        >
          {SWIFT_CODE}
        </SyntaxBlock>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Backend and server-rendered UI: Laravel, Rails, and Blazor
        </h2>
        <p className="mb-4">
          Server-rendered stacks deserve clean, first-class icon packages instead of copy-pasted inline SVGs. Reicon now publishes native packages on Packagist, RubyGems, and NuGet — all sharing the same 2,707 icons in Outline and Filled weights:
        </p>

        <div className="space-y-4">
          <SyntaxBlock
            title="Laravel Blade (reicon/reicon-laravel)"
            onCopy={() => onCopy(LARAVEL_CODE, 'laravel-code')}
            copied={copiedKey === 'laravel-code'}
          >
            {LARAVEL_CODE}
          </SyntaxBlock>

          <SyntaxBlock
            title="Ruby on Rails (reicon-rails)"
            onCopy={() => onCopy(RAILS_CODE, 'rails-code')}
            copied={copiedKey === 'rails-code'}
          >
            {RAILS_CODE}
          </SyntaxBlock>

          <SyntaxBlock
            title="Blazor .NET 8 / 9 (Reicon.Blazor)"
            onCopy={() => onCopy(BLAZOR_CODE, 'blazor-code')}
            copied={copiedKey === 'blazor-code'}
          >
            {BLAZOR_CODE}
          </SyntaxBlock>
        </div>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Switching safely with reicon-codemod and AI agent MCP
        </h2>
        <p className="mb-4">
          Migrating an existing React app by hand is tedious. <Link to="/docs/codemod" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-codemod</Link> is a zero-dependency CLI that maps imports from <code className="text-[#ededed] text-[13px] font-mono">lucide-react</code> (295 icons), <code className="text-[#ededed] text-[13px] font-mono">@heroicons/react</code> 24/20 Outline &amp; Solid (185 + 185 icons), and <code className="text-[#ededed] text-[13px] font-mono">react-feather</code> (206 icons) directly to <code className="text-[#ededed] text-[13px] font-mono">reicon-react</code>. Dry-run is the default and unmapped imports remain untouched.
        </p>

        <SyntaxBlock
          title="Terminal"
          onCopy={() => onCopy(CODEMOD_CODE, 'codemod-code')}
          copied={copiedKey === 'codemod-code'}
        >
          {CODEMOD_CODE}
        </SyntaxBlock>

        <p className="mt-4">
          Pair it with <Link to="/blog/how-to-find-best-icons-with-reicon-mcp" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">reicon-mcp</Link> so Cursor, Claude Code, Codex, Windsurf, and Antigravity can run offline semantic icon search and auto-detect your project framework in under 1 ms.
        </p>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          All supported frameworks and install commands
        </h2>
        <p className="mb-4">
          Every package below pulls from the same MIT-licensed icon source. Select any framework to jump straight to its setup guide.
        </p>

        <div className="overflow-x-auto my-5 rounded-2xl bg-[#1a1a1a] card-inset">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-white/45 font-mono text-[11.5px]">
                <th className="py-3 px-4 font-normal">Framework</th>
                <th className="py-3 px-4 font-normal">Package</th>
                <th className="py-3 px-4 font-normal">Install</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {FRAMEWORK_MATRIX.map((row) => (
                <tr key={row.pkg} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <Link
                      to={row.href}
                      className="text-[#ededed] hover:text-white hover:underline underline-offset-4 decoration-white/30 font-medium"
                    >
                      {row.stack}
                    </Link>
                  </td>
                  <td className="py-2.5 px-4 font-mono text-white/60 whitespace-nowrap">
                    {row.pkg}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-white/75 whitespace-nowrap">
                    {row.install}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {faq && faq.length > 0 && (
        <section>
          <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-4">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {faq.map((item) => (
              <div key={item.question} className="py-4">
                <h3 className="text-[15.5px] font-medium text-[#ededed] mb-1.5 leading-snug">
                  {item.question}
                </h3>
                <p className="text-[14.5px] leading-[1.65] text-[#8f8f8f] m-0">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Get started with Reicon
        </h2>
        <p className="mb-4">
          Browse all 2,707 free icons in the <Link to="/icons" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">icon browser</Link>, inspect every published library on the <Link to="/packages" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">packages page</Link>, or configure offline AI agent search in <Link to="/agents" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">Reicon for Agents</Link>.
        </p>
      </section>
    </>
  );
}
