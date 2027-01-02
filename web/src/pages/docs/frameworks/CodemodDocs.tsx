import SectionHeader from '@/components/docs/SectionHeader';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import { CodemodIcon } from '@/components/docs/framework/icons';

interface Props {
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('#') || trimmed.startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

const USAGE_CODE = `# Preview changes safely (default dry-run)
npx reicon-codemod ./src

# Apply changes in place
npx reicon-codemod ./src --write

# Restrict migration to one icon library
npx reicon-codemod ./src --from lucide --write
npx reicon-codemod ./src --from heroicons --write
npx reicon-codemod ./src --from feather --write

# Print a detailed per-file migration report
npx reicon-codemod ./src --report`;

const SOURCES = [
  { pkg: 'lucide-react', count: '295', notes: 'Maps to reicon-react Outline imports' },
  { pkg: '@heroicons/react/24/outline', count: '185', notes: 'Maps to reicon-react Outline imports' },
  { pkg: '@heroicons/react/20/outline', count: '185', notes: 'Maps to reicon-react Outline imports' },
  { pkg: '@heroicons/react/24/solid', count: '185', notes: 'Adds weight="Filled" to JSX usages' },
  { pkg: '@heroicons/react/20/solid', count: '185', notes: 'Adds weight="Filled" to JSX usages' },
  { pkg: 'react-feather', count: '206', notes: 'Maps to reicon-react Outline imports' },
];

const OPTIONS = [
  { flag: '<paths...>', desc: 'One or more files or directories to scan (.js, .jsx, .ts, .tsx, .mjs, .cjs, .mts, .cts).' },
  { flag: '--from auto|lucide|heroicons|feather', desc: 'Source icon library filter (default: auto).' },
  { flag: '--write', desc: 'Write updated files to disk.' },
  { flag: '--dry-run', desc: 'Preview changes without modifying files (default).' },
  { flag: '--report', desc: 'Print detailed per-file migrated and skipped icon lists.' },
  { flag: '--help, -h', desc: 'Show usage help.' },
];

export default function CodemodDocs({ markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id="codemod-docs" data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id="codemod-docs"
        title="Codemod"
        level="h2"
        markdownContent={markdownContent}
        icon={<CodemodIcon size={30} />}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">
        Zero-dependency codemod CLI (<code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-codemod</code>) to migrate React icon imports from{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">lucide-react</code>,{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">@heroicons/react</code>, and{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">react-feather</code> to{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-react</code>.
      </p>

      <h3 id="codemod-sources" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Supported Sources
      </h3>
      <div className="overflow-x-auto rounded-[20px] bg-[#1a1a1a] card-inset mb-6">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Package</th>
              <th className="px-4 py-2.5 font-medium">Mapped Icons</th>
              <th className="px-4 py-2.5 font-medium">Behavior</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {SOURCES.map((src) => (
              <tr key={src.pkg}>
                <td className="px-4 py-2.5 font-mono text-text-base/80">{src.pkg}</td>
                <td className="px-4 py-2.5 font-mono">{src.count}</td>
                <td className="px-4 py-2.5">{src.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 id="codemod-usage" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Quick Start
      </h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        By default, <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">reicon-codemod</code> runs in <strong>dry-run mode</strong> and does not modify any files. Pass <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">--write</code> when you are ready to apply changes.
      </p>
      <SyntaxBlock
        title="Terminal"
        onCopy={() => onCopy(USAGE_CODE, 'codemod-usage')}
        copied={copiedField === 'codemod-usage'}
      >
        {renderCode(USAGE_CODE)}
      </SyntaxBlock>

      <h3 id="codemod-options" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        CLI Options
      </h3>
      <div className="overflow-x-auto rounded-[20px] bg-[#1a1a1a] card-inset mb-6">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-text-base/[0.03] text-text-base/70">
            <tr>
              <th className="px-4 py-2.5 font-medium">Flag</th>
              <th className="px-4 py-2.5 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-text-base/6 text-text-base/60">
            {OPTIONS.map((opt) => (
              <tr key={opt.flag}>
                <td className="px-4 py-2.5 font-mono text-text-base/80 whitespace-nowrap">{opt.flag}</td>
                <td className="px-4 py-2.5">{opt.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 id="codemod-safety" data-section className="text-lg font-display font-medium text-text-base mb-4 mt-10 scroll-mt-24">
        Safety Guarantees
      </h3>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-6 space-y-2 list-disc list-inside">
        <li><strong>Zero runtime dependencies</strong> - requires only Node.js &gt;= 18.</li>
        <li><strong>Verified mappings</strong> - every target icon in <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">icon-map.json</code> is validated at build time against <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">data/icon-data.json</code> (2,707 exports).</li>
        <li><strong>Never breaks unmapped code</strong> - unmapped icons and <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">type</code> specifiers stay cleanly in their original import statements.</li>
        <li><strong>Alias-aware</strong> - preserves aliased imports like <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">import {'{ Search as SearchIcon }'} from 'lucide-react'</code> and avoids renaming identifiers when collisions or non-JSX references exist.</li>
        <li><strong>Safe directory filtering</strong> - automatically skips <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">node_modules</code>, <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">.git</code>, <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">dist</code>, and <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">build</code>.</li>
      </ul>
    </section>
  );
}
