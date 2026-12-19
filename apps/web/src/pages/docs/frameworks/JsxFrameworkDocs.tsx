import type { ReactNode } from 'react';
import SectionHeader from '@/components/docs/SectionHeader';
import InstallTabs from '@/components/docs/InstallTabs';
import SyntaxBlock from '@/components/docs/SyntaxBlock';

export interface JsxFrameworkConfig {
  id: string;
  title: string;
  packageName: string;
  description: ReactNode;
  capabilities: ReactNode[];
  installDescription: string;
  usageFileTitle: string;
  usageDescription: ReactNode;
  basicCode: string;
  propsIntro: ReactNode;
  propsCode: string;
  subpathCode: string;
  themingCode: string;
  icon: ReactNode;
}

interface Props {
  config: JsxFrameworkConfig;
  markdownContent: string;
  copiedField: string | null;
  onCopy: (text: string, field: string) => void;
}

function renderJsxLines(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const isComment = line.trimStart().startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-text-base/30' : 'text-text-base/80'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

/**
 * Shared documentation section template for JSX-based framework packages.
 */
export default function JsxFrameworkDocs({ config, markdownContent, copiedField, onCopy }: Props) {
  return (
    <section id={config.id} data-section className="mb-16 scroll-mt-24">
      <SectionHeader
        id={config.id}
        title={config.title}
        level="h2"
        markdownContent={markdownContent}
        icon={config.icon}
      />

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-6">{config.description}</p>

      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">What you can accomplish:</p>
      <ul className="text-text-base/60 text-[15px] leading-[1.8] mb-8 space-y-1 list-disc list-inside">
        {config.capabilities.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>

      <h3 className="text-lg font-display font-medium text-text-base mb-4 mt-10">Installation</h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">{config.installDescription}</p>
      <InstallTabs packageName={config.packageName} copiedField={copiedField} onCopy={onCopy} />

      <h3 className="text-lg font-display font-medium text-text-base mb-4 mt-10">Basic Usage</h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">{config.usageDescription}</p>
      <SyntaxBlock
        title={config.usageFileTitle}
        onCopy={() => onCopy(config.basicCode, `${config.id}-basic`)}
        copied={copiedField === `${config.id}-basic`}
      >
        {renderJsxLines(config.basicCode)}
      </SyntaxBlock>

      <h3 className="text-lg font-display font-medium text-text-base mb-4 mt-10">Customizing Icons</h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">{config.propsIntro}</p>
      <SyntaxBlock
        title="Props"
        onCopy={() => onCopy(config.propsCode, `${config.id}-props`)}
        copied={copiedField === `${config.id}-props`}
      >
        {renderJsxLines(config.propsCode)}
      </SyntaxBlock>

      <h3 className="text-lg font-display font-medium text-text-base mb-4 mt-10">Direct Subpath Import</h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        For the smallest production bundle, import individual icons directly from their subpath:
      </p>
      <SyntaxBlock
        title="Subpath Imports"
        onCopy={() => onCopy(config.subpathCode, `${config.id}-subpath`)}
        copied={copiedField === `${config.id}-subpath`}
      >
        {renderJsxLines(config.subpathCode)}
      </SyntaxBlock>

      <h3 className="text-lg font-display font-medium text-text-base mb-4 mt-10">Styling &amp; Tailwind CSS</h3>
      <p className="text-text-base/60 text-[15px] leading-[1.8] mb-4">
        Icons inherit their parent&apos;s text color by default via{' '}
        <code className="text-text-base/70 bg-text-base/6 px-1.5 py-0.5 rounded text-[12px]">currentColor</code>. You can style icons using Tailwind CSS utility classes or inline styles.
      </p>
      <SyntaxBlock
        title="Tailwind CSS Example"
        onCopy={() => onCopy(config.themingCode, `${config.id}-theming`)}
        copied={copiedField === `${config.id}-theming`}
      >
        {renderJsxLines(config.themingCode)}
      </SyntaxBlock>
    </section>
  );
}
