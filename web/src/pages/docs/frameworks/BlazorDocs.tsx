import SectionHeader from '@/components/docs/SectionHeader';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { BlazorIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('@*') || trimmed.startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const INSTALL_CODE = `dotnet add package Reicon.Blazor`;

const IMPORTS_CODE = `@using Reicon.Blazor`;

const USAGE_CODE = `@* Basic outline icon (default size: 24) *@
<ReiconIcon Name="home" />

@* Filled weight, custom size, color, and CSS class *@
<ReiconIcon Name="heart" Weight="ReiconWeight.Filled" Size="20" Color="#9B8AFB" Class="inline-block" />

@* CSS length sizes and PascalCase names work too *@
<ReiconIcon Name="AngleDown" Size="1.5rem" Style="vertical-align:middle" />

@* Unmatched HTML/ARIA attributes are forwarded to <svg> *@
<ReiconIcon Name="search3" aria-hidden="false" aria-label="Search" data-testid="search-icon" />`;

const LOOKUP_CODE = `using Reicon.Blazor;

string? innerSvg = ReiconIcons.Get("home", ReiconWeight.Outline);
IReadOnlyList<string> allNames = ReiconIcons.AllNames; // 2,707 icons`;

const PARAMETERS = [
  { name: 'Name', type: 'string', def: 'required', desc: 'Icon name in kebab-case or PascalCase (case-insensitive).' },
  { name: 'Weight', type: 'ReiconWeight', def: 'ReiconWeight.Outline', desc: 'Outline or Filled.' },
  { name: 'Size', type: 'object?', def: '"24"', desc: 'Numeric size or CSS length string (applied to width and height).' },
  { name: 'Color', type: 'string?', def: 'null', desc: 'CSS color applied via inline color: style (sanitized against injection).' },
  { name: 'Class', type: 'string?', def: 'null', desc: 'CSS class name(s) applied to the <svg> element.' },
  { name: 'Style', type: 'string?', def: 'null', desc: 'Inline CSS style declarations merged with Color.' },
  { name: 'AdditionalAttributes', type: 'Dictionary<string, object>?', def: 'null', desc: 'Captures and forwards unmatched HTML/SVG attributes.' },
];

export default function BlazorDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="blazor-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="blazor-docs"
        title="Blazor"
        level="h2"
        markdownContent={markdownContent}
        icon={<BlazorIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        Official Reicon Razor components for Blazor (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Reicon.Blazor</code>) - 2,707+ Outline and Filled SVG icons. Compatible with <strong>.NET 8</strong> and <strong>.NET 9</strong> across Blazor Web App, Blazor Server, and Blazor WebAssembly, with zero third-party dependencies beyond{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">Microsoft.AspNetCore.Components.Web</code>.
      </p>

      <h3 id="blazor-installation" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Installation
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Install the NuGet package with the .NET CLI, then add the namespace to your{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">_Imports.razor</code>:
      </p>
      <SyntaxBlock
        title=".NET CLI"
        onCopy={() => onCopy(INSTALL_CODE, 'blazor-install')}
        copied={copiedField === 'blazor-install'}
      >
        {renderCode(INSTALL_CODE)}
      </SyntaxBlock>
      <div className="mt-4">
        <SyntaxBlock
          title="_Imports.razor"
          onCopy={() => onCopy(IMPORTS_CODE, 'blazor-imports')}
          copied={copiedField === 'blazor-imports'}
        >
          {renderCode(IMPORTS_CODE)}
        </SyntaxBlock>
      </div>

      <h3 id="blazor-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Basic Usage
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Logos and other outline-only icons automatically fall back to{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ReiconWeight.Outline</code> when{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">ReiconWeight.Filled</code> is requested.
      </p>
      <SyntaxBlock
        title="Example.razor"
        onCopy={() => onCopy(USAGE_CODE, 'blazor-usage')}
        copied={copiedField === 'blazor-usage'}
      >
        {renderCode(USAGE_CODE)}
      </SyntaxBlock>

      <h3 id="blazor-parameters" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Parameters
      </h3>
      <div className="overflow-x-auto rounded-[20px] bg-[#1a1a1a] card-inset mb-6">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Parameter</th>
              <th className="px-4 py-2.5 font-medium">Type</th>
              <th className="px-4 py-2.5 font-medium">Default</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {PARAMETERS.map((p) => (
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

      <h3 id="blazor-lookup" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Programmatic Lookup
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Query inner SVG markup or list all 2,707 available icon names directly in C#:
      </p>
      <SyntaxBlock
        title="Lookup.cs"
        onCopy={() => onCopy(LOOKUP_CODE, 'blazor-lookup')}
        copied={copiedField === 'blazor-lookup'}
      >
        {renderCode(LOOKUP_CODE)}
      </SyntaxBlock>
    </section>
  );
}
