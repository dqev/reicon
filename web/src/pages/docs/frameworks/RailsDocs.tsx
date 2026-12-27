import SectionHeader from '@/components/docs/SectionHeader';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { RailsIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('<%#') || trimmed.startsWith('#');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const GEMFILE_CODE = `gem "reicon-rails"`;

const BUNDLE_CODE = `bundle install`;

const USAGE_CODE = `<%# Outline (default) %>
<%= reicon("home") %>

<%# Filled variant (falls back to outline if unavailable) %>
<%= reicon("heart", weight: :filled, size: 20, color: "#9B8AFB", class: "inline-block") %>

<%# Custom stroke width, style, and data/aria attributes %>
<%= reicon("arrow", stroke_width: 2, class: "text-zinc-500", style: "margin-right:4px;", data: { testid: "arrow-icon" }) %>

<%# String weights are also supported %>
<%= reicon("home", weight: "Filled", size: 32) %>`;

const STANDALONE_CODE = `require "reicon/rails/helper"

class MyView
  include Reicon::Rails::Helper
end

MyView.new.reicon("home", size: 20, class: "icon")`;

const OPTIONS = [
  { name: 'name', type: 'String | Symbol', def: 'required', desc: 'Kebab-case icon name (for example "home", "shield-check")' },
  { name: 'weight', type: 'Symbol | String', def: ':outline', desc: ':outline or :filled (case-insensitive; falls back to outline)' },
  { name: 'size', type: 'Integer | String', def: '24', desc: 'Sets both width and height attributes on <svg>' },
  { name: 'color', type: 'String | nil', def: 'nil', desc: 'Prepends color:<value>; to the inline style attribute' },
  { name: 'stroke_width', type: 'Numeric | String | nil', def: 'nil', desc: 'Overrides stroke-width on the SVG and child shapes' },
  { name: '**attrs', type: 'Hash', def: '{}', desc: 'Extra HTML/SVG attributes including nested data: and aria: hashes' },
];

export default function RailsDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="rails-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="rails-docs"
        title="Rails"
        level="h2"
        markdownContent={markdownContent}
        icon={<RailsIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        The official Ruby on Rails helper gem for Reicon (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-rails</code>). Render 2,707+ handcrafted Outline and Filled icons (5,334 SVGs) directly in ERB views with zero runtime dependencies beyond{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">railties &gt;= 6.1</code>. Requires Ruby &gt;= 2.6.0.
      </p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        <li>Render any Reicon SVG in ERB views via the reicon helper</li>
        <li>Switch between :outline and :filled weights (or strings)</li>
        <li>Pass size, color, stroke_width, class, style, and nested data/aria hashes</li>
        <li>Automatic inclusion into ActionView::Base via the Rails engine</li>
        <li>Works standalone in plain Ruby by requiring reicon/rails/helper</li>
      </ul>

      <h3 id="rails-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Add <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-rails</code> to your{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Gemfile</code> and run Bundler. The Rails engine automatically includes{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon::Rails::Helper</code> into{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ActionView::Base</code>.
      </p>
      <SyntaxBlock
        title="Gemfile"
        onCopy={() => onCopy(GEMFILE_CODE, 'rails-gemfile')}
        copied={copiedField === 'rails-gemfile'}
      >
        {renderCode(GEMFILE_CODE)}
      </SyntaxBlock>
      <div className="mt-4">
        <SyntaxBlock
          title="Terminal"
          onCopy={() => onCopy(BUNDLE_CODE, 'rails-bundle')}
          copied={copiedField === 'rails-bundle'}
        >
          {renderCode(BUNDLE_CODE)}
        </SyntaxBlock>
      </div>

      <h3 id="rails-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Basic Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Call <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon(...)</code> inside any ERB template:
      </p>
      <SyntaxBlock
        title="example.html.erb"
        onCopy={() => onCopy(USAGE_CODE, 'rails-usage')}
        copied={copiedField === 'rails-usage'}
      >
        {renderCode(USAGE_CODE)}
      </SyntaxBlock>

      <h3 id="rails-options" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Helper Options
      </h3>
      <div className="overflow-x-auto rounded-xl border border-text-base/8 mb-4">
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
            {OPTIONS.map((opt) => (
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
      <p className="text-text-base/60 text-[15px] leading-[1.8]">
        Rendered SVGs default to <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">viewBox="0 0 24 24"</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">fill="none"</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">class="reicon"</code>, and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">aria-hidden="true"</code>. Custom classes append alongside <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon</code>.
      </p>

      <h3 id="rails-standalone" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Standalone Ruby Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Include the helper module directly in any plain Ruby class:
      </p>
      <SyntaxBlock
        title="view.rb"
        onCopy={() => onCopy(STANDALONE_CODE, 'rails-standalone')}
        copied={copiedField === 'rails-standalone'}
      >
        {renderCode(STANDALONE_CODE)}
      </SyntaxBlock>

      <h3 id="rails-security" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Security Guarantees
      </h3>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-6 space-y-2 list-disc list-inside">
        <li>Icon names containing path traversal sequences or separators are rejected.</li>
        <li>Names are sanitized to <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">[a-zA-Z0-9-]</code> and resolved paths are verified to stay within <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">lib/reicon/rails/svg/</code>.</li>
        <li>All HTML attribute values are escaped with <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ERB::Util.html_escape</code>.</li>
        <li>Regex replacements use block form to prevent backreference injection.</li>
      </ul>
    </section>
  );
}
