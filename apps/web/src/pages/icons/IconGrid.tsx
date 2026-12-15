import { useState, useEffect, useMemo, useRef, useCallback, type ReactNode } from 'react';
import IconCard, { IconCardSkeleton } from '@/components/ui/IconCard';
import { Highlight } from '@/components/ui/Highlight';
import ReiconProCard from '@/components/ui/ReiconProCard';
import { IconTooltipProvider } from '@/components/ui/IconTooltip';

// 144 items per batch cleanly divides across all responsive grid column layouts
const INITIAL_BATCH = 144;
const STEP_BATCH = 144;
const RUNWAY_THRESHOLD = 1600;
const VISIBLE_STATE_KEY = 'reicon_last_visible_state';
const PRO_SEED_KEY = 'reicon_pro_grid_seed';

const MIN_PRO_GAP = 72;
const PRO_GAP_SPREAD = 52; // gaps span 72..123 icons (~8–14 rows apart on desktop)

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createPrng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getSessionSeed(): number {
  try {
    const saved = sessionStorage.getItem(PRO_SEED_KEY);
    if (saved) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed)) return parsed >>> 0;
    }
    const generated = Math.floor(Math.random() * 0xffffffff) >>> 0;
    sessionStorage.setItem(PRO_SEED_KEY, String(generated));
    return generated;
  } catch {
    return 0x9e3779b9;
  }
}

function buildProCardPositions(totalCards: number, seedKey: string, sessionSeed: number): Map<number, number> {
  const map = new Map<number, number>();
  if (totalCards <= 0) return map;

  const rand = createPrng(sessionSeed ^ hashSeed(seedKey));
  const firstPos = totalCards >= 12 ? Math.floor(rand() * 7) : 0;
  map.set(firstPos, 0);

  let slotIndex = 1;
  let nextPos = firstPos + MIN_PRO_GAP + Math.floor(rand() * PRO_GAP_SPREAD);
  while (nextPos + 18 < totalCards) {
    map.set(nextPos, slotIndex++);
    nextPos += MIN_PRO_GAP + Math.floor(rand() * PRO_GAP_SPREAD);
  }

  return map;
}

interface IconGridProps {
  filteredIcons: string[];
  categoryMap?: Record<string, string>;
  activeStyle: string;
  displaySize: number;
  displayWeight: string;
  ready: boolean;
  filterKey?: string;
  searchQuery: string;
  onSearchClear: () => void;
}

export default function IconGrid({
  filteredIcons,
  categoryMap,
  activeStyle,
  displaySize,
  displayWeight,
  ready,
  filterKey,
  searchQuery,
  onSearchClear,
}: IconGridProps) {
  const resolvedFilterKey = filterKey ?? `ui:${activeStyle}:${searchQuery.trim()}`;
  const [sessionSeed] = useState(getSessionSeed);

  const [visibleCount, setVisibleCount] = useState(() => {
    try {
      const saved = sessionStorage.getItem(VISIBLE_STATE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { key?: string; count?: number };
        if (
          parsed.key === resolvedFilterKey &&
          typeof parsed.count === 'number' &&
          parsed.count > INITIAL_BATCH
        ) {
          return parsed.count;
        }
      }
    } catch {}
    return INITIAL_BATCH;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(
        VISIBLE_STATE_KEY,
        JSON.stringify({ key: resolvedFilterKey, count: visibleCount })
      );
    } catch {}
  }, [resolvedFilterKey, visibleCount]);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const totalCards = filteredIcons.length;
  const isSearching = Boolean(searchQuery.trim());

  const [prevFilterKey, setPrevFilterKey] = useState(resolvedFilterKey);
  if (prevFilterKey !== resolvedFilterKey) {
    setPrevFilterKey(resolvedFilterKey);
    setVisibleCount(INITIAL_BATCH);
  }

  const proPositions = useMemo(() => {
    if (isSearching || totalCards === 0) return new Map<number, number>();
    return buildProCardPositions(totalCards, resolvedFilterKey, sessionSeed);
  }, [isSearching, totalCards, resolvedFilterKey, sessionSeed]);

  const visibleSliceCount = Math.min(visibleCount, totalCards);

  const visibleItems = useMemo(() => {
    const slice = filteredIcons.slice(0, visibleCount);
    const items: ReactNode[] = [];
    for (let i = 0; i < slice.length; i++) {
      const promoSlot = proPositions.get(i);
      if (promoSlot !== undefined) {
        items.push(<ReiconProCard key={`reicon-pro-${promoSlot}`} id={promoSlot} />);
      }
      const name = slice[i];
      items.push(
        <IconCard
          key={name}
          name={name}
          category={categoryMap?.[name]}
          weight={displayWeight}
          size={displaySize}
        />
      );
    }
    return items;
  }, [filteredIcons, visibleCount, proPositions, categoryMap, displayWeight, displaySize]);

  const hasMore = visibleCount < totalCards;

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => {
      if (prev >= totalCards) return prev;
      return Math.min(prev + STEP_BATCH, totalCards);
    });
  }, [totalCards]);

  const checkRunway = useCallback(() => {
    if (visibleCount >= totalCards) return;

    const scrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
    const viewportHeight = window.innerHeight;
    const documentHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
      document.documentElement.offsetHeight
    );

    const remaining = documentHeight - (scrollY + viewportHeight);
    if (remaining < RUNWAY_THRESHOLD) {
      loadMore();
    }
  }, [visibleCount, totalCards, loadMore]);

  useEffect(() => {
    if (visibleCount >= totalCards) return;
    const rafId = requestAnimationFrame(() => {
      checkRunway();
    });
    return () => cancelAnimationFrame(rafId);
  }, [visibleCount, totalCards, checkRunway]);

  useEffect(() => {
    if (!hasMore) return;

    let rafId: number | null = null;
    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        checkRunway();
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    onScrollOrResize();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [hasMore, checkRunway]);

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
      if (!node) return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting) {
            loadMore();
          }
        },
        { rootMargin: '1200px 0px 1200px 0px' }
      );
      observer.observe(node);
      observerRef.current = observer;
    },
    [loadMore]
  );

  useEffect(() => {
    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, []);

  if (!ready) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-9 gap-2 sm:gap-2.5">
        {Array.from({ length: 96 }).map((_, i) => (
          <IconCardSkeleton key={i} size={displaySize} />
        ))}
      </div>
    );
  }

  if (totalCards === 0) {
    return (
      <>
        <div role="status" aria-live="polite" className="sr-only">No icons found</div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <svg className="w-12 h-12 text-white/20 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          {searchQuery ? (
            <>
              <p className="text-sm text-text-muted">No icons found for &quot;{searchQuery}&quot;</p>
              <button
                onClick={onSearchClear}
                className="mt-3 text-[#9B8AFB] text-sm hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-white mb-1">Icons coming soon</p>
              <p className="text-xs text-[#8f8f8f]">This set is being prepared and will be available soon.</p>
            </>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">Showing {visibleSliceCount} of {totalCards} icons</div>
      <IconTooltipProvider openDelay={100} closeDelay={120}>
        <Highlight
          className="absolute inset-0 rounded-2xl sm:rounded-[18px] border border-white/[0.08] bg-white/[0.04] pointer-events-none"
        >
          <div className="grid grid-flow-dense grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-9 gap-2 sm:gap-2.5">
            {visibleItems}
          </div>
        </Highlight>
      </IconTooltipProvider>

      {hasMore && (
        <div
          ref={sentinelRef}
          className="flex justify-center items-center py-8 h-12 w-full min-h-[48px] select-none pointer-events-none"
          aria-hidden="true"
        >
          <span className="h-4 w-4 animate-spin rounded-full border border-white/20 border-t-[#9B8AFB] opacity-40" />
        </div>
      )}
    </>
  );
}
