import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { SEARCH_TOOL, APPLY_TOOL } from './config';

interface ToolsSectionProps {
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

export default function ToolsSection({ copiedField, onCopy }: ToolsSectionProps) {
  return (
    <>
      <h3 id="mcp-agent-workflow" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Agent Workflow
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        A typical two-step flow for an AI agent to locate and insert a Reicon icon:
      </p>

      <div className="space-y-6 text-[14px] text-text-base/50 leading-relaxed mb-8">
        <div className="flex gap-4">
          <div className="w-6 h-6 rounded-full bg-text-base/10 text-text-base font-medium flex items-center justify-center shrink-0 text-xs mt-1">1</div>
          <div className="flex-1">
            <h4 className="text-text-base font-medium mb-1">Search with keywords or concepts</h4>
            <p className="mb-3">Use keywords or concepts like <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">padlock</code>, <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">dashboard</code>, or <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">external link</code>. Offline search handles synonyms, distance-1 typos, and returns exact <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">pascal</code> exports.</p>
            <SyntaxBlock
              title="search_icons"
              onCopy={() => onCopy(SEARCH_TOOL, 'mcp-search-tool')}
              copied={copiedField === 'mcp-search-tool'}
            >
              <span className="text-[#61afef] font-medium">search_icons</span>
              <span className="text-text-base/40">{'({ '}</span>
              <span className="text-[#e06c75]">query</span>
              <span className="text-text-base/40">: </span>
              <span className="text-[#98c379]">"dashboard"</span>
              <span className="text-text-base/40">{' })'}</span>
            </SyntaxBlock>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="w-6 h-6 rounded-full bg-text-base/10 text-text-base font-medium flex items-center justify-center shrink-0 text-xs mt-1">2</div>
          <div className="flex-1">
            <h4 className="text-text-base font-medium mb-1">Apply with auto framework detection</h4>
            <p className="mb-3">Set <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">framework: "auto"</code> (default) to detect your stack across 21 frameworks and return <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">importStatement</code>, <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">docsSnippet</code>, <code className="text-text-base/70 bg-text-base/6 px-1 py-0.5 rounded text-[12px]">installCommand</code>, and whether the package is already installed.</p>
            <SyntaxBlock
              title="apply_icon"
              onCopy={() => onCopy(APPLY_TOOL, 'mcp-apply-tool')}
              copied={copiedField === 'mcp-apply-tool'}
            >
              <span className="text-[#61afef] font-medium">apply_icon</span>
              <span className="text-text-base/40">(</span>
              <span className="text-text-base/40">{'{'}</span>
              {'\n  '}
              <span className="text-[#e06c75]">name</span>
              <span className="text-text-base/40">: </span>
              <span className="text-[#98c379]">"layout"</span>
              <span className="text-text-base/40">,</span>
              {'\n  '}
              <span className="text-[#e06c75]">framework</span>
              <span className="text-text-base/40">: </span>
              <span className="text-[#98c379]">"auto"</span>
              <span className="text-text-base/40">,</span>
              {'\n  '}
              <span className="text-[#e06c75]">size</span>
              <span className="text-text-base/40">: </span>
              <span className="text-[#d19a66]">20</span>
              {'\n'}
              <span className="text-text-base/40">{'}'}</span>
              <span className="text-text-base/40">)</span>
            </SyntaxBlock>
          </div>
        </div>
      </div>

      <h3 id="mcp-tools-reference" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Tools Reference
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        The server exposes five MCP tools for agentic workflows:
      </p>

      <div className="overflow-x-auto mb-8 rounded-xl border border-text-base/6">
        <table className="w-full text-left text-[14px]">
          <thead>
            <tr className="border-b border-text-base/6 bg-text-base/3">
              <th className="px-5 py-3 font-medium text-text-base">Tool</th>
              <th className="px-5 py-3 font-medium text-text-base">Input</th>
              <th className="px-5 py-3 font-medium text-text-base">Returns</th>
            </tr>
          </thead>
          <tbody className="text-text-base/55">
            <tr className="border-b border-text-base/6">
              <td className="px-5 py-3 font-mono text-text-base/70">search_icons</td>
              <td className="px-5 py-3"><code className="text-[12px]">query</code>, optional <code className="text-[12px]">weight</code>, <code className="text-[12px]">limit</code></td>
              <td className="px-5 py-3">Ranked matches with <code className="text-[12px]">name</code>, <code className="text-[12px]">pascal</code>, weight, category, tags, and score (~8 ms warm, offline)</td>
            </tr>
            <tr className="border-b border-text-base/6">
              <td className="px-5 py-3 font-mono text-text-base/70">detect_framework</td>
              <td className="px-5 py-3">optional <code className="text-[12px]">projectDir</code></td>
              <td className="px-5 py-3">Detected <code className="text-[12px]">framework</code>, <code className="text-[12px]">packageName</code>, <code className="text-[12px]">installCommand</code>, <code className="text-[12px]">installed</code>, confidence, and evidence</td>
            </tr>
            <tr className="border-b border-text-base/6">
              <td className="px-5 py-3 font-mono text-text-base/70">view_icon</td>
              <td className="px-5 py-3"><code className="text-[12px]">name</code> (kebab or PascalCase), optional <code className="text-[12px]">weight</code></td>
              <td className="px-5 py-3">Raw SVG string, viewBox, tags, and category (defaults to Outline)</td>
            </tr>
            <tr className="border-b border-text-base/6">
              <td className="px-5 py-3 font-mono text-text-base/70">apply_icon</td>
              <td className="px-5 py-3"><code className="text-[12px]">name</code>, optional <code className="text-[12px]">framework</code> (default <code className="text-[12px]">"auto"</code>), <code className="text-[12px]">weight</code>, <code className="text-[12px]">size</code>, <code className="text-[12px]">color</code>, <code className="text-[12px]">projectDir</code></td>
              <td className="px-5 py-3">Ready-to-paste <code className="text-[12px]">importStatement</code>, <code className="text-[12px]">docsSnippet</code>, and framework metadata for all 21 outputs</td>
            </tr>
            <tr>
              <td className="px-5 py-3 font-mono text-text-base/70">list_categories</td>
              <td className="px-5 py-3">None</td>
              <td className="px-5 py-3">All 39 distinct category values</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
