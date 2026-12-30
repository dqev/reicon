import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ClayButton from '@/components/ui/Button';
import { formatCount, useNpmDownloads } from '@/hooks/useNpmDownloads';
import promptMarkdown from '@/docs/PROMPT.md?raw';
import {
  LaravelIcon,
  RailsIcon,
  SwiftIcon,
} from '@/components/docs/framework/icons';
import HeroIconBg from './HeroIconBg';

interface Props {
  stars?: number | null;
}

export default function Hero(_props: Props = {}) {
  const { total } = useNpmDownloads();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    []
  );

  const copyPrompt = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(promptMarkdown);
      } else {
        const ta = document.createElement('textarea');
        ta.value = promptMarkdown;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section className="hero-section relative w-full flex flex-col items-center px-4 sm:px-6">
      <HeroIconBg />
      <div className="w-full max-w-[1160px] mx-auto flex flex-col flex-1 relative z-[1]">
        {/* Flex-1 wrapper: centers hero content in available space */}
        <div className="flex-1 flex flex-col items-center justify-center py-10 sm:py-14">
          <div className="w-full max-w-[820px] mx-auto flex flex-col items-center text-center">
            {/* Top hero badges */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
              <div className="hero-badge flex items-center justify-center gap-1.5 leading-none font-sans font-normal text-[13px]">
                <span className="leading-none font-sans font-normal tabular-nums">
                  {total === null ? 'npm downloads' : `${formatCount(total)} downloads`}
                </span>
              </div>

              <Link
                to="/packages"
                className="hero-badge group"
                aria-label="Newly added frameworks: Swift, Laravel, and Rails"
              >
                <span>Newly added</span>
                <span className="hero-eyebrow-icons" aria-hidden="true">
                  <span className="hero-eyebrow-icon">
                    <SwiftIcon size={11} />
                  </span>
                  <span className="hero-eyebrow-icon">
                    <LaravelIcon size={11} />
                  </span>
                  <span className="hero-eyebrow-icon">
                    <RailsIcon size={11} />
                  </span>
                </span>
                <span className="text-white/40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-white/80" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>

            {/* Main title */}
            <h1 className="home-hero-title">
              The icon library designers actually want.
            </h1>

            {/* Subtitle */}
            <p className="home-hero-subtitle">
              Free, open-source SVG icons. 2,700+ pixel-perfect icons in Outline and Filled, built for designers and developers.
            </p>

            {/* Primary & Secondary skill CTA row */}
            <div className="skill-cta-row justify-center">
              <ClayButton to="/icons" variant="primary" className="skill-btn skill-btn--primary">
                <span>Browse</span>
              </ClayButton>

              <ClayButton to="/docs" variant="secondary" className="skill-btn skill-btn--secondary">
                <span>Get Started</span>
              </ClayButton>

              <button
                type="button"
                onClick={copyPrompt}
                className="clay-btn clay-primary skill-btn skill-btn--primary"
                aria-label="Copy prompt"
              >
                <span className="prompt-copy-label">
                  <span className={copied ? 'prompt-copy-hidden' : undefined}>Prompt</span>
                  <span className={copied ? undefined : 'prompt-copy-hidden'}>Copied!</span>
                </span>
              </button>
            </div>
          </div>
        </div>{/* end flex-1 centering wrapper */}

        {/* Centered Sponsors in a single line at the bottom of Hero */}
        <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-7 pb-6 pt-3 select-none">
          <span className="text-[12px] sm:text-[13px] text-[#737373] font-normal tracking-[-0.01em]">
            Sponsored by
          </span>
          <a
            href="https://uigoodies.com/?utm_source=reicon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Sponsor: Ui Goodies"
            className="inline-flex items-center opacity-60 hover:opacity-100 transition-opacity duration-200"
          >
            <img
              src="/ui/ui-goodies-logo.svg"
              alt="Ui Goodies"
              className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
            />
          </a>
          <a
            href="https://beui.dev/?utm_source=reicon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Sponsor: beUI Pro"
            className="inline-flex items-center opacity-60 hover:opacity-100 transition-opacity duration-200"
          >
            <img
              src="/ui/beuipro.svg"
              alt="beUI Pro"
              className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
            />
          </a>
          <a
            href="https://serveros.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Sponsor: ServerOS"
            className="inline-flex items-center opacity-60 hover:opacity-100 transition-opacity duration-200"
          >
            <img
              src="/ui/serverOS-word.svg"
              alt="ServerOS"
              className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
            />
          </a>
        </div>
      </div>
    </section>
  );
}
