import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { SiOpenai, SiWindsurf } from 'react-icons/si';
import { PAGE_META } from '@/data/page-meta';
import ClayButton from '@/components/ui/Button';
import SyntaxBlock from '@/components/docs/SyntaxBlock';
import promptMarkdown from '@/docs/PROMPT.md?raw';
import {
  AGENT_FAQS,
  AGENT_STORIES,
  CODEMOD_QUICK_CODE,
  DISCOVERY_LINKS,
  MCP_CONFIG_JSON,
  MIGRATION_STATS,
} from './data';

function V0Logo() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        d="M9.50321 5.5H13.2532C13.3123 5.5 13.3704 5.5041 13.4273 5.51203L9.51242 9.42692C9.50424 9.36912 9.5 9.31006 9.5 9.25L9.5 5.5L8 5.5L8 9.25C8 10.7688 9.23122 12 10.75 12H14.5V10.5L10.75 10.5C10.6899 10.5 10.6309 10.4958 10.5731 10.4876L14.4904 6.57028C14.4988 6.62897 14.5032 6.68897 14.5032 6.75V10.5H16.0032V6.75C16.0032 5.23122 14.772 4 13.2532 4H9.50321V5.5ZM0 5V5.00405L5.12525 11.5307C5.74119 12.3151 7.00106 11.8795 7.00106 10.8822V5H5.50106V9.58056L1.90404 5H0Z"
      />
    </svg>
  );
}

const AGENT_LOGOS = [
  {
    name: 'Claude',
    icon: <img src="/framework-logos/claude.svg" alt="" width={16} height={16} className="w-4 h-4 shrink-0" />,
  },
  {
    name: 'OpenAI Codex',
    icon: <SiOpenai size={15} className="text-[#ededed] shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Windsurf',
    icon: <SiWindsurf size={16} className="text-[#ededed] shrink-0" aria-hidden="true" />,
  },
  {
    name: 'Antigravity',
    icon: <img src="/framework-logos/antigravity.svg" alt="" width={16} height={16} className="w-4 h-4 shrink-0 object-contain" />,
  },
  {
    name: 'VS Code',
    icon: <img src="/framework-logos/vscode.svg" alt="" width={16} height={16} className="w-4 h-4 shrink-0" />,
  },
  {
    name: 'v0',
    icon: <V0Logo />,
  },
  {
    name: 'MCP',
    icon: <img src="/framework-logos/mcp.svg" alt="" width={16} height={16} className="w-4 h-4 shrink-0" />,
  },
];

function renderCode(code: string) {
  return code.split('\n').map((line, index, lines) => {
    const trimmed = line.trimStart();
    const isComment = trimmed.startsWith('#') || trimmed.startsWith('//');
    return (
      <span key={index}>
        <span className={isComment ? 'text-white/30' : 'text-white/85'}>{line}</span>
        {index < lines.length - 1 ? '\n' : null}
      </span>
    );
  });
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

export default function AgentsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('revealed');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyText(text);
    if (!ok) return;
    setCopiedKey(key);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const meta = PAGE_META['/agents'] ?? {
    title: 'Reicon for AI Agents - MCP, Skills & Codemod',
    description:
      'Use Reicon in Claude Code, OpenAI Codex, Windsurf, Antigravity, VS Code, and v0 with offline MCP search, agent skills, llms.txt, and one-command migration from Lucide, Heroicons, or Feather.',
    url: 'https://reicon.dev/agents',
    ogImage: 'https://reicon.dev/og/agents.png',
  };

  return (
    <div className="flex-1">
      <Helmet>
        <title>{meta.title}</title>
        <meta name="description" content={meta.description} />
        <link rel="canonical" href={meta.url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={meta.url} />
        <meta property="og:site_name" content="Reicon" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
        <meta property="og:image" content={meta.ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@reicon_dev" />
        <meta name="twitter:title" content={meta.title} />
        <meta name="twitter:description" content={meta.description} />
        <meta name="twitter:image" content={meta.ogImage} />
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Reicon', item: 'https://reicon.dev' },
              { '@type': 'ListItem', position: 2, name: 'Agents', item: 'https://reicon.dev/agents' },
            ],
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: AGENT_FAQS.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: { '@type': 'Answer', text: item.answer },
            })),
          })}
        </script>
      </Helmet>

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-[1120px] mx-auto px-5 md:px-10 pt-14 sm:pt-20 md:pt-24 pb-10 md:pb-14 text-center">
          <div className="max-w-[740px] mx-auto flex flex-col items-center">
            <Link to="/docs/mcp" className="hero-badge group mb-4">
              <span>MCP · CLI · Codemod · Skills</span>
              <span
                className="text-white/40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-white/80"
                aria-hidden="true"
              >
                →
              </span>
            </Link>

            <h1 className="home-hero-title">
              Built for coding agents.
            </h1>

            <p className="home-hero-subtitle">
              Give your agent offline icon search, verified framework imports, and safe migration from Lucide, Heroicons, or Feather.
            </p>

            <div className="skill-cta-row justify-center">
              <button
                type="button"
                onClick={() => handleCopy(promptMarkdown, 'hero-prompt')}
                className="clay-btn clay-accent skill-btn skill-btn--secondary"
              >
                <span className="prompt-copy-label">
                  <span className={copiedKey === 'hero-prompt' ? 'prompt-copy-hidden' : undefined}>
                    Copy Prompt
                  </span>
                  <span className={copiedKey === 'hero-prompt' ? undefined : 'prompt-copy-hidden'}>
                    Copied!
                  </span>
                </span>
              </button>

              <ClayButton to="/docs/mcp" variant="primary" className="skill-btn skill-btn--primary">
                <span>MCP Docs</span>
              </ClayButton>
            </div>
          </div>

          {/* Works with logos */}
          <div className="mt-12 sm:mt-14 flex flex-col items-center gap-4">
            <span className="text-[12px] text-[#737373]">Works with</span>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:gap-x-8">
              {AGENT_LOGOS.map((client) => (
                <span
                  key={client.name}
                  className="inline-flex items-center gap-2 text-[13px] font-medium text-[#b5b5b5] opacity-80 hover:opacity-100 transition-opacity duration-200 select-none"
                >
                  {client.icon}
                  <span>{client.name}</span>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Alternating Visual Showcase */}
        <div className="max-w-[1120px] mx-auto px-5 md:px-10 py-6 md:py-10 space-y-16 sm:space-y-24">
          {AGENT_STORIES.map((story) => (
            <section
              key={story.title}
              className="reveal grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 items-center"
            >
              {/* Visual card */}
              <div className={story.reverse ? 'md:order-2' : 'md:order-1'}>
                <div className="group rounded-[24px] overflow-hidden">
                  <img
                    src={story.image}
                    alt={story.alt}
                    width={1160}
                    height={878}
                    loading="lazy"
                    decoding="async"
                    className="block w-full h-auto transition-transform duration-300 ease-out group-hover:scale-[1.008] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
              </div>

              {/* Copy */}
              <div
                className={`flex flex-col items-start gap-3.5 ${
                  story.reverse ? 'md:order-1 md:pr-4' : 'md:order-2 md:pl-4'
                }`}
              >
                <h2 className="font-display font-medium text-[26px] sm:text-[32px] leading-[1.15] tracking-[-0.025em] text-[#fefefe] m-0">
                  {story.title}
                </h2>
                <p className="text-[14px] sm:text-[15px] leading-[1.65] text-[#8f8f8f] max-w-[440px] m-0">
                  {story.description}
                </p>

                {story.chips && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {story.chips.map((chip) => (
                      <span
                        key={chip}
                        className="inline-flex items-center h-6 px-2.5 rounded-full bg-white/[0.04] text-[11.5px] font-mono text-[#a3a3a3] card-inset"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                )}

                {story.link && (
                  <div className="pt-1">
                    {story.link.external ? (
                      <a
                        href={story.link.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#ededed] hover:text-[#9B8AFB] transition-colors"
                      >
                        <span>{story.link.label}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    ) : (
                      <Link
                        to={story.link.to}
                        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#ededed] hover:text-[#9B8AFB] transition-colors"
                      >
                        <span>{story.link.label}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Setup & Migration */}
        <section className="reveal max-w-[1120px] mx-auto px-5 md:px-10 pt-16 sm:pt-24 pb-10">
          <div className="mb-8 sm:mb-10">
            <h2 className="font-display tracking-[-0.02em] leading-[1.2] mb-2.5">
              <span className="block font-medium text-[24px] sm:text-[30px] text-[#fefefe]">
                Set up once.
              </span>
              <span className="block font-medium text-[24px] sm:text-[30px] text-[#767676]">
                Migrate without breaking imports
              </span>
            </h2>
            <p className="text-[14px] text-[#8f8f8f] max-w-[460px] m-0">
              Add the MCP config to your editor, or run the zero-dependency codemod on any React codebase.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div>
              <SyntaxBlock
                title="mcp.json"
                onCopy={() => handleCopy(MCP_CONFIG_JSON, 'mcp-config')}
                copied={copiedKey === 'mcp-config'}
              >
                {MCP_CONFIG_JSON}
              </SyntaxBlock>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[#737373]">
                <span>Discovery:</span>
                {DISCOVERY_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[#a3a3a3] hover:text-[#9B8AFB] transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <SyntaxBlock
                title="Terminal"
                onCopy={() => handleCopy(CODEMOD_QUICK_CODE, 'codemod')}
                copied={copiedKey === 'codemod'}
              >
                {renderCode(CODEMOD_QUICK_CODE)}
              </SyntaxBlock>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#8f8f8f]">
                {MIGRATION_STATS.map((s) => (
                  <span key={s.pkg} className="inline-flex items-center gap-1.5">
                    <code className="font-mono text-[#c9c9c9]">{s.pkg}</code>
                    <span className="font-mono text-[#9B8AFB] tabular-nums">{s.count}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Questions */}
        <section className="reveal max-w-[680px] mx-auto px-5 md:px-10 pt-14 sm:pt-20 pb-24">
          <h2 className="font-sans font-normal text-[22px] sm:text-[26px] text-[#fefefe] tracking-[-0.02em] text-center mb-8 sm:mb-10">
            Questions
          </h2>

          <div className="border-t border-[#262626]">
            {AGENT_FAQS.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div key={item.id} className="border-b border-[#262626]">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex items-center justify-between w-full text-left py-4 sm:py-4.5 group cursor-pointer"
                  >
                    <span className="font-sans font-normal text-[14px] sm:text-[15px] text-[#ededed] group-hover:text-white transition-colors pr-4">
                      {item.question}
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`w-4 h-4 text-[#767676] group-hover:text-white transition-transform duration-300 ease-in-out shrink-0 ml-4 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-5 pt-1 text-[13px] sm:text-[14px] font-normal text-[#9e9e9e] leading-[1.65]">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
