import { Link } from 'react-router-dom';
import SyntaxBlock from '@/components/docs/SyntaxBlock';

interface PostProps {
  copiedKey: string | null;
  onCopy: (text: string, key: string) => void;
}

const MCP_CONFIG = `{
  "mcpServers": {
    "reicon": {
      "command": "npx",
      "args": ["reicon-mcp"]
    }
  }
}`;

const AGENT_PROMPT = `You have access to the reicon MCP server (2,700+ icons, outline & filled).
- Always call \`search_icons\` to find the exact icon name before writing an import or JSX component. Never guess icon names.
- When you find the right icon, call \`get_icon_code\` with the user's framework (react, vue, svelte) or use standard \`import { IconName } from 'reicon-react'\`.
- Prefer outline weight unless the user asks for filled icons.`;

const REACT_CODE = `import { Lock, Calendar, MovieClap, ShieldCheck } from 'reicon-react';

export function SettingsItem() {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-white/[0.06]">
      <ShieldCheck size={20} className="text-[#9B8AFB]" />
      <span className="text-[14px] text-white">Two-factor authentication</span>
    </div>
  );
}`;

export default function McpIconsPost({ copiedKey, onCopy }: PostProps) {
  return (
    <>
      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          The problem with AI agents and icons
        </h2>
        <p className="mb-4">
          When you ask Cursor, Claude Code, or Windsurf to write UI code, it moves fast. But icons are where it usually breaks.
        </p>
        <p className="mb-4">
          Language models do not know what icon packages you actually have installed, or what exact names those packages export. So the model guesses. It invents names like <code className="text-white text-[13px] font-mono">PadlockIcon</code>, <code className="text-white text-[13px] font-mono">FiAppointmentCalendar</code>, or <code className="text-white text-[13px] font-mono">UserCheckMark</code>.
        </p>
        <p>
          Then you run the dev server, TypeScript throws an error because the export does not exist, and you have to stop what you are doing to manually find and paste the real icon name.
        </p>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          How Reicon MCP fixes this
        </h2>
        <p className="mb-4">
          We built <code className="text-[#ededed] text-[13px] font-mono">reicon-mcp</code> to give your coding agent a direct search tool over all 2,700+ Reicon icons.
        </p>
        <p className="mb-4">
          Instead of guessing names out of thin air, your agent calls <code className="text-white text-[13px] font-mono">search_icons</code> to query the library and pick the best match.
        </p>
        <p>
          In the latest version, we added an offline semantic search engine to the MCP server. It runs completely locally on your machine in under 1 millisecond. No API key, no external servers, and no GPU needed.
        </p>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Why semantic search matters for icons
        </h2>
        <p className="mb-4">
          Traditional icon search relies on exact keyword matching. But people (and AI agents) almost never search for the literal file name.
        </p>
        <p className="mb-4">
          If you are building an auth modal, you think of &ldquo;padlock&rdquo;, not just &ldquo;lock&rdquo;. If you are building a movie app, you search &ldquo;cinema&rdquo;, but the icon might be named &ldquo;movie-clap&rdquo; or &ldquo;film&rdquo;. If you are making a booking feature, you search &ldquo;appointment&rdquo;, but the icon is named &ldquo;calendar&rdquo;.
        </p>
        <p className="mb-4">
          With simple substring search, every single one of those returns zero results.
        </p>
        <p>
          The offline neural engine in Reicon MCP maps those concepts automatically:
        </p>

        <div className="overflow-x-auto my-6 rounded-2xl bg-[#1a1a1a] card-inset">
          <table className="w-full text-left text-[13px] font-mono border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-white/45">
                <th className="py-2.5 px-4 font-normal">Agent Search</th>
                <th className="py-2.5 px-4 font-normal">Exact Match</th>
                <th className="py-2.5 px-4 font-normal text-[#ededed]">Reicon MCP Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              <tr>
                <td className="py-2.5 px-4 text-white">padlock</td>
                <td className="py-2.5 px-4 text-white/40">0 results</td>
                <td className="py-2.5 px-4 text-white">lock, lock-open, key</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 text-white">cinema</td>
                <td className="py-2.5 px-4 text-white/40">0 results</td>
                <td className="py-2.5 px-4 text-white">movie-clap, film, video</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 text-white">appointment</td>
                <td className="py-2.5 px-4 text-white/40">0 results</td>
                <td className="py-2.5 px-4 text-white">calendar, clock</td>
              </tr>
              <tr>
                <td className="py-2.5 px-4 text-white">settinsg (typo)</td>
                <td className="py-2.5 px-4 text-white/40">0 results</td>
                <td className="py-2.5 px-4 text-white">settings, gear, sliders</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Setting it up in Cursor and Claude
        </h2>
        <p className="mb-4">
          You do not need to install anything globally. You can run Reicon MCP directly through <code className="text-white text-[13px] font-mono">npx</code>.
        </p>
        <p className="mb-3">
          In Cursor, create or edit <code className="text-white text-[13px] font-mono">.cursor/mcp.json</code>:
        </p>

        <SyntaxBlock
          title=".cursor/mcp.json"
          onCopy={() => onCopy(MCP_CONFIG, 'mcp-config')}
          copied={copiedKey === 'mcp-config'}
        >
          {MCP_CONFIG}
        </SyntaxBlock>

        <p className="mt-4 mb-2">
          For Claude Code CLI, add it with:
        </p>
        <div className="p-3 rounded-xl bg-[#1a1a1a] card-inset font-mono text-[13px] text-[#ededed] flex items-center justify-between gap-3">
          <span className="truncate">claude mcp add reicon npx reicon-mcp</span>
          <button
            type="button"
            onClick={() => onCopy('claude mcp add reicon npx reicon-mcp', 'cli')}
            className="text-xs text-white/45 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {copiedKey === 'cli' ? 'Copied' : 'Copy'}
          </button>
        </div>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          The prompt rule to stop hallucinations
        </h2>
        <p className="mb-4">
          Even with MCP configured, an agent might sometimes fall back on its training data if not instructed. Add this short rule to your <code className="text-white text-[13px] font-mono">.cursorrules</code> file or Claude project prompt:
        </p>

        <SyntaxBlock
          title=".cursorrules prompt"
          onCopy={() => onCopy(AGENT_PROMPT, 'prompt-rule')}
          copied={copiedKey === 'prompt-rule'}
        >
          {AGENT_PROMPT}
        </SyntaxBlock>

        <p className="mt-4">
          With this rule in place, whenever you ask the agent to add an icon or build a screen, it will call <code className="text-white text-[13px] font-mono">search_icons</code> first, find the real export name, and import it cleanly.
        </p>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Generating framework-ready components
        </h2>
        <p className="mb-4">
          Once the agent picks an icon, it can call <code className="text-[#ededed] text-[13px] font-mono">get_icon_code</code> to get the exact import and component structure for React, Vue, or Svelte:
        </p>

        <SyntaxBlock
          title="React example"
          onCopy={() => onCopy(REACT_CODE, 'react-code')}
          copied={copiedKey === 'react-code'}
        >
          {REACT_CODE}
        </SyntaxBlock>
      </section>

      <section>
        <h2 className="font-display font-medium text-[21px] sm:text-[23px] text-[#fefefe] tracking-[-0.02em] mb-3">
          Summary
        </h2>
        <p className="mb-4">
          Reicon MCP makes icon search work the way it should for AI coding assistants: offline, instant, and tolerant of human conceptual queries.
        </p>
        <p>
          Check the full <Link to="/docs/mcp" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">MCP Documentation</Link> for available tools, or browse all 2,700+ icons in the <Link to="/icons" className="text-[#ededed] underline underline-offset-4 decoration-white/30 hover:decoration-white">Icon Library</Link>.
        </p>
      </section>
    </>
  );
}
