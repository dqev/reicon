import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  formatVariantLabel,
  PRO_LOGIN_URL,
  PRO_PRICING_URL,
  PRO_TEAM_MAILTO,
} from '@/lib/proApi';
import { track } from '@/lib/analytics';
import type { ProModalOptions } from './ProModalContext';

type PlanId = 'lifetime' | 'team';

interface ProPlan {
  id: PlanId;
  label: string;
  badge: string;
  price: string;
  detail: string;
  ctaLabel: string;
  href: string;
  external: boolean;
}

const PRO_PLANS: readonly ProPlan[] = [
  {
    id: 'lifetime',
    label: '1 developer',
    badge: 'Lifetime',
    price: '$9',
    detail: 'once',
    ctaLabel: 'Get Pro Lifetime · $9',
    href: PRO_PRICING_URL,
    external: true,
  },
  {
    id: 'team',
    label: 'Multiple seats',
    badge: 'Team',
    price: 'Custom',
    detail: 'invoice',
    ctaLabel: 'Contact for Team License',
    href: PRO_TEAM_MAILTO,
    external: false,
  },
];

const PRO_BENEFITS = [
  'Pay once, no subscription',
  'All 8 styles (21,016+ SVG icons)',
  'Private @reicon-pro/* npm, CLI & MCP',
] as const;

const BG_ICONS = [
  'info', 'bell', 'sparkles', 'alert-circle', 'shield', 'cloud', 'sun', 'moon',
  'check-circle', 'help-circle', 'settings', 'star', 'user', 'users', 'trophy', 'mail',
  'file', 'search', 'download', 'upload', 'globe', 'code', 'clock', 'lock',
  'layers', 'award', 'eye', 'key', 'calendar', 'folder', 'compass', 'trash',
  'heart', 'camera', 'play', 'mic', 'music', 'video', 'image', 'filter',
  'sliders', 'wifi', 'cpu', 'database', 'send', 'edit', 'link', 'share',
  'bookmark', 'tag', 'gift', 'flag', 'crown', 'home', 'sparkles', 'settings',
  'star', 'shield', 'bell', 'globe', 'layers', 'folder', 'code', 'lock',
] as const;

interface QuoteItem {
  name: string;
  role: string;
  text: string;
  avatarInitial: string;
  avatarImg: string;
}

const MODAL_QUOTES: readonly QuoteItem[] = [
  {
    name: 'Dhruv Jain',
    role: '@maddhruv',
    text: 'Ok! I am migrating away from lucide-icons! you convinced me in 2 minutes',
    avatarInitial: 'D',
    avatarImg: 'https://unavatar.io/x/maddhruv',
  },
  {
    name: 'Guillermo Rauch',
    role: 'CEO, Vercel',
    text: 'The 1.5px CSS stroke consistency on Reicon is top tier!',
    avatarInitial: 'G',
    avatarImg: 'https://unavatar.io/x/rauchg',
  },
  {
    name: 'Paco Coursey',
    role: 'Creator of cmdk',
    text: 'Finally an icon library built with proper React component ergonomics and clean SVG outputs.',
    avatarInitial: 'P',
    avatarImg: 'https://unavatar.io/x/pacocoursey',
  },
  {
    name: 'Nucleo Icons',
    role: '@nucleoicons',
    text: 'Dev! Reicon looks great btw',
    avatarInitial: 'N',
    avatarImg: 'https://unavatar.io/x/nucleoicons',
  },
  {
    name: '索螺丝',
    role: '@fiapp_pro',
    text: "Took a look at reicon, and it's beautifully crafted. I'm thinking of replacing hugeicons.",
    avatarInitial: '索',
    avatarImg: 'https://unavatar.io/x/fiapp_pro',
  },
];

function MarqueeQuoteCard({ item }: { item: QuoteItem }) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  return (
    <div className="shrink-0 w-[264px] sm:w-[280px] mr-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] px-3.5 py-3 flex flex-col justify-between gap-2.5">
      <p className="text-[12.5px] leading-[1.45] text-white/75 m-0 line-clamp-2">
        &ldquo;{item.text}&rdquo;
      </p>
      <div className="flex items-center gap-2 min-w-0">
        <span className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[10px] font-medium text-white/75 overflow-hidden">
          {item.avatarInitial}
          {!avatarFailed && (
            <img
              src={item.avatarImg}
              alt=""
              width={24}
              height={24}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover rounded-full"
              onError={() => setAvatarFailed(true)}
            />
          )}
        </span>
        <span className="text-[12px] font-medium text-white/85 truncate">{item.name}</span>
        <span className="text-[11px] text-white/40 truncate">{item.role}</span>
      </div>
    </div>
  );
}

interface ProUpgradeModalProps {
  isOpen: boolean;
  options: ProModalOptions;
  onClose: () => void;
}

export default function ProUpgradeModal({
  isOpen,
  options,
  onClose,
}: ProUpgradeModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>('lifetime');
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const radioGroupId = useId();
  const prefersReducedMotion = useReducedMotion();

  const selectedPlan = PRO_PLANS.find((p) => p.id === selectedPlanId) ?? PRO_PLANS[0];
  const variantLabel = options.variant ? formatVariantLabel(options.variant) : null;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    track('pro_modal_open', {
      variant: options.variant,
      icon: options.iconName,
      source: options.source,
    });

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose, options.iconName, options.source, options.variant]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="pro-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-[120] flex items-end md:items-center justify-center bg-black/75 backdrop-blur-md md:p-6"
          role="presentation"
        >
          <motion.div
            key="pro-modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.985 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full md:max-w-[820px] max-h-[90dvh] md:max-h-[calc(100dvh-3rem)] overflow-hidden rounded-t-[24px] md:rounded-[24px] bg-[#141414] border border-white/[0.08] card-inset shadow-[0_32px_90px_rgba(0,0,0,0.78)] flex flex-col md:grid md:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]"
            data-lenis-prevent
          >
            {/* Seamless Left Atmospheric Icon Field (Desktop only — zero logo, zero text, zero seam) */}
            <div
              className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-[56%] overflow-hidden select-none"
              aria-hidden="true"
            >
              <div
                className="absolute inset-0 grid grid-cols-8 gap-5 p-5 place-items-center opacity-[0.14]"
                style={{
                  maskImage:
                    'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0.12) 78%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0.12) 78%, transparent 100%)',
                }}
              >
                {BG_ICONS.map((icon, idx) => (
                  <span key={`${icon}-${idx}`} className="inline-flex">
                    <re-icon
                      icon={icon}
                      weight="outline"
                      size={22}
                      color="#ededed"
                    />
                  </span>
                ))}
              </div>

              {/* Top & bottom soft vignette so edges feel merged */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to bottom, #141414 0%, transparent 20%, transparent 80%, #141414 100%)',
                }}
              />

              {/* Blur-dissolve bridge merging left icon field seamlessly into right panel */}
              <div
                className="absolute inset-y-0 right-0 w-[62%] backdrop-blur-[5px]"
                style={{
                  background:
                    'linear-gradient(to right, transparent 0%, rgba(20,20,20,0.45) 42%, rgba(20,20,20,0.88) 78%, #141414 100%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, #000 45%, #000 100%)',
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 45%, #000 100%)',
                }}
              />
            </div>

            {/* Mobile drag handle */}
            <div className="md:hidden relative z-10 flex justify-center pt-2.5 pb-0.5 shrink-0" aria-hidden="true">
              <span className="h-1 w-9 rounded-full bg-white/15" />
            </div>

            {/* Empty spacer column on desktop so content sits seamlessly over right side */}
            <div className="hidden md:block relative z-10 min-h-[480px]" aria-hidden="true" />

            {/* Right Content Panel (Full layout on mobile) */}
            <div className="relative z-10 flex flex-col overflow-y-auto px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 md:py-8 md:pr-8 md:pl-2">
              {/* Compact Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {variantLabel && (
                    <span className="inline-flex items-center gap-1 mb-1.5 text-[10.5px] font-mono uppercase tracking-[0.08em] text-white/50">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#9B8AFB]" aria-hidden="true" />
                      <span>{variantLabel} · Pro</span>
                    </span>
                  )}
                  <h2
                    id={titleId}
                    className="font-display text-[22px] sm:text-[25px] font-medium tracking-[-0.025em] leading-[1.18] text-[#fefefe] m-0"
                  >
                    Get all 21,016+ icons
                  </h2>
                  <p className="mt-1.5 text-[13px] sm:text-[13.5px] leading-snug text-white/50 m-0">
                    {options.iconName
                      ? `Unlock ${variantLabel || 'Pro'} for ${options.iconName} and every style.`
                      : 'Every icon in eight styles, as SVG and ready-made code.'}
                  </p>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close Pro modal"
                  className="-mr-1 -mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/40 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 4L4 12M4 4L12 12"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {/* License Selector */}
              <div className="mt-5">
                <p
                  id={radioGroupId}
                  className="text-[11px] font-mono uppercase tracking-[0.08em] text-white/35 mb-2 m-0"
                >
                  License
                </p>

                <div
                  role="radiogroup"
                  aria-labelledby={radioGroupId}
                  className="flex flex-col gap-1.5"
                >
                  {PRO_PLANS.map((plan) => {
                    const isSelected = selectedPlanId === plan.id;
                    return (
                      <label
                        key={plan.id}
                        className={`flex items-center justify-between gap-3 min-h-[48px] px-3.5 py-2.5 rounded-xl border transition-colors duration-150 cursor-pointer select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white/30 ${
                          isSelected
                            ? 'bg-white/[0.06] border-white/[0.12] text-white'
                            : 'bg-transparent border-white/[0.05] text-white/65 hover:bg-white/[0.03] hover:text-white/90'
                        }`}
                      >
                        <input
                          type="radio"
                          name="reicon-pro-plan"
                          value={plan.id}
                          checked={isSelected}
                          onChange={() => setSelectedPlanId(plan.id)}
                          className="sr-only"
                        />

                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-full border transition-colors ${
                              isSelected
                                ? 'border-white/90 bg-white'
                                : 'border-white/25 bg-transparent'
                            }`}
                          >
                            {isSelected && (
                              <span className="h-[6px] w-[6px] rounded-full bg-[#141414]" />
                            )}
                          </span>
                          <span className="flex items-baseline gap-1.5 min-w-0">
                            <span className="text-[14px] font-medium truncate">
                              {plan.label}
                            </span>
                            <span
                              className={`text-[12px] truncate ${
                                isSelected ? 'text-white/50' : 'text-white/35'
                              }`}
                            >
                              {plan.badge}
                            </span>
                          </span>
                        </span>

                        <span className="flex items-baseline gap-1 shrink-0">
                          <span className="text-[14px] font-medium tabular-nums text-white">
                            {plan.price}
                          </span>
                          <span className="text-[11px] font-mono text-white/35">
                            {plan.detail}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Benefits */}
              <ul
                className="mt-4 flex flex-col gap-2 p-0 list-none m-0"
                aria-label="Included in Reicon Pro"
              >
                {PRO_BENEFITS.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-2.5 text-[13px] text-white/75"
                  >
                    <svg
                      className="w-3.5 h-3.5 text-white/50 shrink-0"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3.5 8.5L6.5 11.5L12.5 4.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>

              {/* Testimonials Marquee */}
              <div
                className="pro-modal-marquee relative mt-5 -mx-1 overflow-hidden"
                style={{
                  maskImage:
                    'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)',
                }}
                aria-label="Developer testimonials"
              >
                <div className="pro-modal-marquee-track">
                  {[...MODAL_QUOTES, ...MODAL_QUOTES].map((item, idx) => (
                    <MarqueeQuoteCard key={`${item.name}-${idx}`} item={item} />
                  ))}
                </div>
              </div>

              {/* Crisp, Grounded Primary Button + Quiet Secondary Link */}
              <div className="mt-5 flex flex-col items-center gap-3">
                <a
                  href={selectedPlan.href}
                  target={selectedPlan.external ? '_blank' : undefined}
                  rel={selectedPlan.external ? 'noopener noreferrer' : undefined}
                  onClick={() =>
                    track('pro_modal_cta_click', {
                      plan: selectedPlan.id,
                      variant: options.variant,
                    })
                  }
                  className="inline-flex w-full min-h-[44px] items-center justify-center rounded-xl bg-[#f4f4f5] hover:bg-white active:scale-[0.99] px-5 text-[14px] font-medium text-[#111111] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-all duration-150 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#141414]"
                >
                  {selectedPlan.ctaLabel}
                </a>

                <a
                  href={PRO_LOGIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] text-white/45 hover:text-white/80 underline underline-offset-4 transition-colors"
                >
                  I have a license
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
