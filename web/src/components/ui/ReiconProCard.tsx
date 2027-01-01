import { memo } from 'react';
import { HighlightItem } from './Highlight';
import { useProModal } from './ProModalContext';

const PRO_FEATURES = ['All Pro variants', 'Private package', 'MCP'] as const;

interface ReiconProCardProps {
  id?: string | number;
}

function ReiconProCard({ id = 0 }: ReiconProCardProps) {
  const { openProModal } = useProModal();

  return (
    <HighlightItem
      value={`reicon-pro-promo-${id}`}
      className="col-span-3 row-span-2 w-full h-full"
    >
      <button
        type="button"
        onClick={() => openProModal({ source: 'pro-card' })}
        className="group flex flex-col w-full h-full min-h-[200px] overflow-hidden bg-[#181818] hover:bg-[#1c1c1c] border border-white/[0.06] hover:border-[#9B8AFB]/35 rounded-2xl sm:rounded-[18px] transition-all duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B8AFB]/60"
        aria-label="Reicon Pro - All variants, private package, and MCP for $9 one-time payment"
      >
        <div className="relative flex-1 min-h-0 w-full overflow-hidden bg-[#121212] border-b border-white/[0.06]">
          <img
            src="/ui/reicon-pro.webp"
            alt="Reicon Pro preview"
            className="w-full h-full object-cover object-[center_22%] transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            loading="eager"
            decoding="async"
          />
        </div>

        <div className="shrink-0 px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[14px] sm:text-[15px] font-semibold tracking-tight text-[#fbfbfb] whitespace-nowrap">
                Reicon Pro
              </span>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-[#9B8AFB]/15 border border-[#9B8AFB]/30 text-[#c9bffe] text-[10px] font-mono font-semibold tracking-[0.04em] whitespace-nowrap shrink-0">
                $9 ONE-TIME
              </span>
            </div>

            <span className="inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-medium text-[#9B8AFB] group-hover:text-[#b4a7fc] transition-colors duration-150 whitespace-nowrap shrink-0">
              <span>Unlock</span>
              <span
                className="transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                →
              </span>
            </span>
          </div>

          <ul
            className="flex items-center flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-[11.5px] text-[#b8b8b8]"
            aria-label="Included in Reicon Pro"
          >
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <svg
                  className="w-3 h-3 text-[#9B8AFB] shrink-0"
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3.5 8.5L6.5 11.5L12.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </button>
    </HighlightItem>
  );
}

export default memo(ReiconProCard);
