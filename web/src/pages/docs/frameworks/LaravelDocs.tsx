import SectionHeader from '@/components/docs/SectionHeader';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { LaravelIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('{{--') || trimmed.startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const INSTALL_CODE = `composer require reicon/reicon-laravel`;

const BASIC_CODE = `{{-- Dynamic component --}}
<x-reicon name="home" size="24" />
<x-reicon name="heart" weight="Filled" color="#9B8AFB" class="inline-block" />

{{-- Anonymous shorthand components --}}
<x-reicon::home size="20" class="text-zinc-500" />
<x-reicon::heart-filled size="20" class="text-pink-500" />`;

const ATTRIBUTES_CODE = `<x-reicon name="shield-check" size="32" class="text-emerald-500" />
<x-reicon name="bell" weight="Filled" :size="20" color="#9B8AFB" />`;

const TAILWIND_CODE = `<button type="button" class="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
    <x-reicon::shield-check size="18" class="text-emerald-300" />
    <span>Verified</span>
</button>`;

const PUBLISH_CODE = `php artisan vendor:publish --tag=reicon-svg`;

const PROPS = [
  { name: 'name', type: 'string', def: 'required', desc: 'Kebab-case icon name (for example home, shield-check) on <x-reicon>' },
  { name: 'weight', type: 'string', def: "'Outline'", desc: "'Outline' or 'Filled' (case-insensitive)" },
  { name: 'size', type: 'int | string', def: '24', desc: 'Sets both width and height attributes on the <svg>' },
  { name: 'color', type: '?string', def: 'null', desc: 'Prepends color:<value>; to the inline style attribute' },
];

export default function LaravelDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="laravel-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="laravel-docs"
        title="Laravel"
        level="h2"
        markdownContent={markdownContent}
        icon={<LaravelIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        The official Laravel Blade component package for Reicon (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon/reicon-laravel</code>). Render 2,707+ handcrafted Outline and Filled SVG icons with dynamic{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;x-reicon&gt;</code> or shorthand{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;x-reicon::name&gt;</code> Blade components. Supports PHP 8.1+ and Laravel 10, 11, and 12.
      </p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        <li>Use dynamic &lt;x-reicon name="..." /&gt; or shorthand &lt;x-reicon::home /&gt; components</li>
        <li>Switch between Outline and Filled weights with zero build step</li>
        <li>Pass size, color, class, and any standard HTML/SVG attributes</li>
        <li>Automatic ReiconServiceProvider registration via Laravel auto-discovery</li>
        <li>Optionally publish raw SVGs to public/vendor/reicon</li>
      </ul>

      <h3 id="laravel-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Install via Composer. Laravel auto-discovery registers{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon\Laravel\ReiconServiceProvider</code> automatically.
      </p>
      <SyntaxBlock
        title="Composer"
        onCopy={() => onCopy(INSTALL_CODE, 'laravel-install')}
        copied={copiedField === 'laravel-install'}
      >
        {renderCode(INSTALL_CODE)}
      </SyntaxBlock>

      <h3 id="laravel-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Basic Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Use either the dynamic component or the anonymous shorthand component syntax inside any Blade template:
      </p>
      <SyntaxBlock
        title="example.blade.php"
        onCopy={() => onCopy(BASIC_CODE, 'laravel-basic')}
        copied={copiedField === 'laravel-basic'}
      >
        {renderCode(BASIC_CODE)}
      </SyntaxBlock>

      <h3 id="laravel-props" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Props &amp; Attributes
      </h3>
      <div className="overflow-x-auto rounded-xl border border-text-base/8 mb-4">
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
            {PROPS.map((p) => (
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
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Extra attributes such as <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">class</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">style</code>, and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">aria-*</code> merge onto the rendered{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">&lt;svg&gt;</code> alongside defaults{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">class="reicon"</code> and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">aria-hidden="true"</code>.
      </p>
      <SyntaxBlock
        title="Blade"
        onCopy={() => onCopy(ATTRIBUTES_CODE, 'laravel-attrs')}
        copied={copiedField === 'laravel-attrs'}
      >
        {renderCode(ATTRIBUTES_CODE)}
      </SyntaxBlock>

      <h3 id="laravel-styling" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Styling with Tailwind CSS
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Icons inherit <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">currentColor</code>, so Tailwind text and spacing utilities work directly:
      </p>
      <SyntaxBlock
        title="Button.blade.php"
        onCopy={() => onCopy(TAILWIND_CODE, 'laravel-tailwind')}
        copied={copiedField === 'laravel-tailwind'}
      >
        {renderCode(TAILWIND_CODE)}
      </SyntaxBlock>

      <h3 id="laravel-publish" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Publish Raw SVGs
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Optionally publish all raw SVG files to{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">public/vendor/reicon</code>:
      </p>
      <SyntaxBlock
        title="Artisan"
        onCopy={() => onCopy(PUBLISH_CODE, 'laravel-publish')}
        copied={copiedField === 'laravel-publish'}
      >
        {renderCode(PUBLISH_CODE)}
      </SyntaxBlock>
    </section>
  );
}
