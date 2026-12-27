import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { SiBuymeacoffee } from 'react-icons/si';
import { PAGE_META } from '@/data/page-meta';

const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/devch';
const CONTACT_EMAIL = 'hello@reicon.dev';

interface CurrentSponsor {
  name: string;
  url: string;
  logo: React.ReactNode;
}

const CURRENT_SPONSORS: CurrentSponsor[] = [
  {
    name: 'Ui Goodies',
    url: 'https://uigoodies.com/?utm_source=reicon',
    logo: (
      <img
        src="/ui/ui-goodies-logo.svg"
        alt="Ui Goodies"
        className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
      />
    ),
  },
  {
    name: 'beUI Pro',
    url: 'https://beui.dev/?utm_source=reicon',
    logo: (
      <img
        src="/ui/beuipro.svg"
        alt="beUI Pro"
        className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
      />
    ),
  },
  {
    name: 'ServerOS',
    url: 'https://serveros.com/',
    logo: (
      <img
        src="/ui/serverOS-word.svg"
        alt="ServerOS"
        className="h-4.5 sm:h-5 w-auto grayscale brightness-125"
      />
    ),
  },
  {
    name: 'Motion Video',
    url: 'https://motionvideo.xyz/',
    logo: (
      <span className="inline-flex items-center gap-2 text-[14px] font-medium text-[#ededed] tracking-[-0.01em] grayscale brightness-125">
        <img
          src="/ui/motionvideo.svg"
          alt=""
          className="h-4.5 w-4.5 rounded-full object-cover"
        />
        <span>Motion Video</span>
      </span>
    ),
  },
];

interface SponsorFaqItem {
  id: string;
  question: string;
  answer: string;
}

const SPONSOR_FAQS: SponsorFaqItem[] = [
  {
    id: 'is-it-an-ad',
    question: 'Is it an ad?',
    answer:
      'Not like a typical banner ad. Your brand appears as a native wordmark in the hero and a styled card in our sponsors section that matches the rest of Reicon. No ad networks, no third-party tracking scripts, and no popups.',
  },
  {
    id: 'how-many-people',
    question: 'How many people will see it?',
    answer:
      'Reicon reaches thousands of designers and frontend engineers each week across the homepage, icon browser, framework documentation, npm packages, and GitHub repository.',
  },
  {
    id: 'how-to-support',
    question: 'Can I make a one-time contribution or sponsor a brand?',
    answer:
      'Both. Support ongoing development with a quick one-time tip or monthly membership on Buy Me a Coffee. If you want to feature your company or product on Reicon, reach out at hello@reicon.dev after contributing.',
  },
];

export default function SponsorPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const meta = PAGE_META['/sponsor'] ?? {
    title: 'Sponsor Reicon - Reicon',
    description:
      'Support ongoing open-source development of Reicon on Buy Me a Coffee and reach designers and developers across the homepage, hero, and README.',
    url: 'https://reicon.dev/sponsor',
    ogImage: 'https://reicon.dev/og/support.png',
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
              { '@type': 'ListItem', position: 2, name: 'Sponsor', item: 'https://reicon.dev/sponsor' },
            ],
          })}
        </script>
      </Helmet>

      <main className="max-w-[1080px] mx-auto w-full px-5 md:px-10 pt-12 md:pt-16 pb-24">
        {/* Hero */}
        <section className="text-center">
          <h1 className="font-display font-medium text-[34px] sm:text-[46px] leading-[1.06] tracking-[-0.03em] text-[#fefefe]">
            Sponsor
          </h1>
          <p className="mt-3.5 max-w-[460px] mx-auto text-[14px] sm:text-[15px] leading-[1.6] text-[#8f8f8f]">
            Support free, open-source icons for designers and developers.
            <br className="hidden sm:inline" /> Back Reicon on Buy Me a Coffee or partner with us directly.
          </p>

          <div className="mt-7 flex justify-center">
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="clay-btn !h-10 !px-6 text-[13px] sm:text-[14px] !text-[#121212] bg-[#FFDD00] hover:bg-[#ffe533] active:bg-[#f2d200] shadow-[0_1px_3px_0_rgba(0,0,0,0.12),inset_0_1px_0_0_rgba(255,255,255,0.5),inset_0_0_0_1px_rgba(0,0,0,0.08)]"
            >
              <SiBuymeacoffee className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Support on Buy Me a Coffee</span>
            </a>
          </div>

          {/* 3 Visual Wireframe Preview Cards */}
          <div className="mt-12 max-w-[840px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Hero Wordmark */}
            <div className="flex flex-col items-center">
              <div className="w-full rounded-[20px] bg-[#161616] card-inset p-3.5">
                <div className="aspect-[16/10] w-full rounded-[13px] border border-white/[0.05] bg-[#101010] p-3 flex flex-col justify-between overflow-hidden">
                  <div className="grid grid-cols-[1.15fr_0.85fr] gap-2.5 items-center flex-1">
                    <div className="flex flex-col gap-1.5">
                      <div className="h-1.5 w-8 rounded-full bg-white/[0.08]" />
                      <div className="h-2.5 w-full rounded bg-white/[0.12]" />
                      <div className="h-2.5 w-4/5 rounded bg-white/[0.12]" />
                      <div className="mt-1 flex gap-1.5">
                        <div className="h-3 w-8 rounded-full bg-white/[0.1]" />
                        <div className="h-3 w-10 rounded-full bg-[#FFDD00]/30" />
                      </div>
                    </div>
                    <div className="h-14 rounded-xl bg-white/[0.04] border border-white/[0.05] flex items-center justify-center">
                      <div className="h-7 w-7 rounded-lg bg-white/[0.06] rotate-12" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-center gap-2">
                    <div className="h-2 w-8 rounded-full bg-white/[0.07]" />
                    <div className="h-3 w-11 rounded-md bg-white/[0.08]" />
                    <div className="h-3 w-12 rounded-md bg-[#FFDD00] shadow-[0_0_12px_rgba(255,221,0,0.35)]" />
                    <div className="h-3 w-10 rounded-md bg-white/[0.08]" />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-[1.5] text-[#737373] text-center max-w-[230px]">
                Your wordmark in the hero, right below the main headline.
              </p>
            </div>

            {/* Homepage Sponsor Card */}
            <div className="flex flex-col items-center">
              <div className="w-full rounded-[20px] bg-[#161616] card-inset p-3.5">
                <div className="aspect-[16/10] w-full rounded-[13px] border border-white/[0.05] bg-[#101010] p-3 grid grid-cols-2 gap-2 overflow-hidden">
                  <div className="rounded-lg bg-white/[0.04] p-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-white/[0.08]" />
                      <div className="h-1.5 w-3/4 rounded bg-white/[0.08]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                      <div className="h-1.5 w-7 rounded bg-white/[0.09]" />
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#FFDD00] p-2 flex flex-col justify-between shadow-[0_0_16px_rgba(255,221,0,0.22)]">
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-[#121212]/25" />
                      <div className="h-1.5 w-4/5 rounded bg-[#121212]/25" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <div className="h-2.5 w-2.5 rounded-full bg-[#121212]/30" />
                        <div className="h-1.5 w-7 rounded bg-[#121212]/30" />
                      </div>
                      <div className="h-2 w-5 rounded-full bg-[#121212]/20" />
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.04] p-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-white/[0.08]" />
                      <div className="h-1.5 w-2/3 rounded bg-white/[0.08]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                      <div className="h-1.5 w-7 rounded bg-white/[0.09]" />
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.04] p-2 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded bg-white/[0.08]" />
                      <div className="h-1.5 w-3/4 rounded bg-white/[0.08]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-white/[0.12]" />
                      <div className="h-1.5 w-7 rounded bg-white/[0.09]" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-[1.5] text-[#737373] text-center max-w-[230px]">
                A card on the homepage, styled like every card around it.
              </p>
            </div>

            {/* Sponsor Page & README */}
            <div className="flex flex-col items-center">
              <div className="w-full rounded-[20px] bg-[#161616] card-inset p-3.5">
                <div className="aspect-[16/10] w-full rounded-[13px] border border-white/[0.05] bg-[#101010] p-3 flex flex-col justify-between overflow-hidden">
                  <div className="flex items-center justify-between pb-2 border-b border-white/[0.05]">
                    <div className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-white/[0.15]" />
                      <div className="h-1.5 w-9 rounded bg-white/[0.1]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="h-3 w-8 rounded-full bg-[#FFDD00]/25 border border-[#FFDD00]/40" />
                      <div className="h-3 w-3 rounded-full bg-white/[0.08]" />
                    </div>
                  </div>
                  <div className="flex-1 flex flex-col items-center justify-center gap-2">
                    <div className="h-2 w-16 rounded bg-white/[0.08]" />
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-11 rounded-md bg-white/[0.06]" />
                      <div className="h-5 w-12 rounded-md bg-[#FFDD00] shadow-[0_0_12px_rgba(255,221,0,0.3)]" />
                      <div className="h-5 w-11 rounded-md bg-white/[0.06]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-3 rounded bg-white/[0.04]" />
                    <div className="h-3 rounded bg-white/[0.04]" />
                    <div className="h-3 rounded bg-white/[0.04]" />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[12px] leading-[1.5] text-[#737373] text-center max-w-[230px]">
                Your mark on the Sponsor page and Reicon&apos;s GitHub README.
              </p>
            </div>
          </div>
        </section>

        {/* Current Sponsors */}
        <section className="mt-16 sm:mt-20 text-center">
          <p className="text-[12px] sm:text-[13px] font-medium text-[#8f8f8f] mb-5">
            Current sponsors
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-9">
            {CURRENT_SPONSORS.map((sponsor) => (
              <a
                key={sponsor.name}
                href={sponsor.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Sponsor: ${sponsor.name}`}
                className="inline-flex items-center opacity-60 hover:opacity-100 transition-opacity duration-200"
              >
                {sponsor.logo}
              </a>
            ))}
          </div>
        </section>

        {/* Where your brand appears */}
        <section className="mt-16 sm:mt-20">
          <p className="max-w-[520px] mx-auto text-center text-[14px] sm:text-[15px] leading-[1.65] text-[#8f8f8f]">
            <strong className="font-medium text-[#fefefe]">Where your brand appears.</strong>{' '}
            For brand sponsorships, your wordmark shows in the hero, your card in the sponsors section on the homepage,
            and your mark on this page and our README.
          </p>

          {/* 3-Point Terms */}
          <div className="mt-10 sm:mt-12 max-w-[440px] mx-auto space-y-5 text-[14px] sm:text-[15px] leading-[1.65] text-[#8f8f8f]">
            <p>
              <strong className="font-medium text-[#fefefe]">You upload the art.</strong>{' '}
              Three assets - the hero wordmark, the logo icon, and your short description. We preview everything with
              you before it goes live.
            </p>
            <p>
              <strong className="font-medium text-[#fefefe]">Flexible support.</strong>{' '}
              One-time coffee or monthly membership - no contract, cancel any time.
            </p>
            <p>
              <strong className="font-medium text-[#fefefe]">You change it any time.</strong>{' '}
              New art, new link, new line - live the same day.
            </p>
          </div>
        </section>

        {/* Questions */}
        <section className="mt-20 sm:mt-24 max-w-[640px] mx-auto">
          <h2 className="font-display font-medium text-[26px] sm:text-[32px] text-[#fefefe] tracking-[-0.02em] text-center mb-8 sm:mb-10">
            Questions
          </h2>

          <div className="border-t border-[#262626]">
            {SPONSOR_FAQS.map((item, index) => {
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

          <p className="mt-6 text-center text-[13px] text-[#767676]">
            Something else?{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-[#ededed] underline underline-offset-4 hover:text-[#FFDD00] transition-colors"
            >
              Write to us.
            </a>
          </p>
        </section>
      </main>
    </div>
  );
}
