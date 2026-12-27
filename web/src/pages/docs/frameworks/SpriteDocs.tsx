import SectionHeader from '@/components/docs/SectionHeader';
import InstallTabs from '@/components/docs/InstallTabs';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { SpriteIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('<!--') || trimmed.startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const BASIC_CODE = `<link rel="stylesheet" href="node_modules/reicon-sprite/reicon.css" />

<!-- Outline (default) -->
<svg class="reicon" aria-hidden="true">
  <use href="/reicon.svg#reicon-home"></use>
</svg>

<!-- Filled -->
<svg class="reicon reicon-lg" style="color: #9B8AFB" aria-hidden="true">
  <use href="/reicon.svg#reicon-heart-filled"></use>
</svg>`;

const STYLING_CODE = `<svg class="reicon reicon-sm" aria-hidden="true">
  <use href="/reicon.svg#reicon-star"></use>
</svg>

<svg class="reicon reicon-xl text-indigo-400" aria-hidden="true">
  <use href="/reicon.svg#reicon-shield-check"></use>
</svg>`;

const CLI_CODE = `# Pick specific icons
npx reicon-sprite home heart search3 --out public/icons.svg

# Include filled or both weights
npx reicon-sprite home heart --weight filled --out public/icons.svg
npx reicon-sprite home heart --weight both --out public/icons.svg

# Auto-scan your templates/source for #reicon-* references
npx reicon-sprite --scan src/ --out public/icons.svg

# List all available icon names
npx reicon-sprite --list`;

const SINGLE_WEIGHT_CODE = `<!-- Outline only -->
<svg class="reicon" aria-hidden="true">
  <use href="/outline.svg#reicon-bell"></use>
</svg>

<!-- Filled only -->
<svg class="reicon" aria-hidden="true">
  <use href="/filled.svg#reicon-bell-filled"></use>
</svg>`;

const TS_CODE = `import type { ReiconName } from 'reicon-sprite';

export function iconHref(name: ReiconName, filled = false) {
  return \`/reicon.svg#reicon-\${name}\${filled ? '-filled' : ''}\`;
}`;

const FILES = [
  { name: 'reicon.svg', desc: 'Combined sprite sheet with all Outline and Filled icons' },
  { name: 'outline.svg', desc: 'Outline-only sprite sheet for smaller bundles' },
  { name: 'filled.svg', desc: 'Filled-only sprite sheet for smaller bundles' },
  { name: 'reicon.css', desc: 'Helper CSS classes (.reicon, .reicon-sm, .reicon-md, .reicon-lg, .reicon-xl)' },
  { name: 'icon-names.json', desc: 'JSON array of all 2,707 kebab-case icon names' },
  { name: 'index.d.ts', desc: 'TypeScript union type ReiconName for autocomplete and validation' },
];

const SIZES = [
  { cls: '.reicon', value: '1.5rem (24px default)' },
  { cls: '.reicon-sm', value: '1rem (16px)' },
  { cls: '.reicon-md', value: '1.25rem (20px)' },
  { cls: '.reicon-lg', value: '1.5rem (24px)' },
  { cls: '.reicon-xl', value: '2rem (32px)' },
];

export default function SpriteDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="sprite-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="sprite-docs"
        title="Sprite"
        level="h2"
        markdownContent={markdownContent}
        icon={<SpriteIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        The official Reicon SVG sprite sheets package (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-sprite</code>). Ship 2,707+ handcrafted Outline and Filled icons as standard{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;symbol&gt;</code> sprite sheets with a lightweight CSS helper - ideal for HTML, HTMX, Rails, Django, Laravel, and any server-rendered app.
      </p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        <li>Reference any of 2,707+ icons via standard &lt;svg&gt;&lt;use href="..."&gt;&lt;/use&gt;&lt;/svg&gt;</li>
        <li>Serve combined reicon.svg or smaller outline.svg / filled.svg sheets</li>
        <li>Style icons with reicon.css utility classes and currentColor</li>
        <li>Use icon-names.json and ReiconName TypeScript types</li>
        <li>Zero JavaScript runtime required</li>
      </ul>

      <h3 id="sprite-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Install <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-sprite</code> and copy the sprite sheet you need plus <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon.css</code> into your public assets directory.
      </p>
      <InstallTabs packageName="reicon-sprite" copiedField={copiedField} onCopy={onCopy} />

      <h3 id="sprite-files" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Included Files
      </h3>
      <div className="overflow-x-auto rounded-xl border border-text-base/8 mb-6">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">File</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {FILES.map((file) => (
              <tr key={file.name}>
                <td className="px-4 py-2.5 font-mono text-text-base/80">{file.name}</td>
                <td className="px-4 py-2.5">{file.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 id="sprite-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Basic Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Symbol IDs follow <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-&lt;name&gt;</code> for Outline and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-&lt;name&gt;-filled</code> for Filled.
      </p>
      <SyntaxBlock
        title="index.html"
        onCopy={() => onCopy(BASIC_CODE, 'sprite-basic')}
        copied={copiedField === 'sprite-basic'}
      >
        {renderCode(BASIC_CODE)}
      </SyntaxBlock>

      <h3 id="sprite-styling" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Sizing &amp; CSS Helper
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon.css</code> provides inline alignment, <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">currentColor</code> inheritance, and size utility classes:
      </p>
      <div className="overflow-x-auto rounded-xl border border-text-base/8 mb-4">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Class</th>
              <th className="px-4 py-2.5 font-medium">Size</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {SIZES.map((s) => (
              <tr key={s.cls}>
                <td className="px-4 py-2.5 font-mono text-text-base/80">{s.cls}</td>
                <td className="px-4 py-2.5">{s.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SyntaxBlock
        title="Sizing & Color"
        onCopy={() => onCopy(STYLING_CODE, 'sprite-styling')}
        copied={copiedField === 'sprite-styling'}
      >
        {renderCode(STYLING_CODE)}
      </SyntaxBlock>

      <h3 id="sprite-cli" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Tiny Subset CLI (Recommended)
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Instead of serving the full sprite sheet, generate a 2-5 KB subset containing only the icons your project uses or auto-scan your templates for{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">#reicon-*</code> references:
      </p>
      <SyntaxBlock
        title="Terminal"
        onCopy={() => onCopy(CLI_CODE, 'sprite-cli')}
        copied={copiedField === 'sprite-cli'}
      >
        {renderCode(CLI_CODE)}
      </SyntaxBlock>

      <h3 id="sprite-single-weight" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Single-Weight Sprites
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Serve <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">outline.svg</code> or{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">filled.svg</code> when your project only needs one weight, roughly halving the sprite file size.
      </p>
      <SyntaxBlock
        title="Single Weight"
        onCopy={() => onCopy(SINGLE_WEIGHT_CODE, 'sprite-single')}
        copied={copiedField === 'sprite-single'}
      >
        {renderCode(SINGLE_WEIGHT_CODE)}
      </SyntaxBlock>

      <h3 id="sprite-typescript" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        TypeScript Types
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Use the generated <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ReiconName</code> union type to validate icon references in your helpers or templates:
      </p>
      <SyntaxBlock
        title="iconHref.ts"
        onCopy={() => onCopy(TS_CODE, 'sprite-ts')}
        copied={copiedField === 'sprite-ts'}
      >
        {renderCode(TS_CODE)}
      </SyntaxBlock>
    </section>
  );
}
