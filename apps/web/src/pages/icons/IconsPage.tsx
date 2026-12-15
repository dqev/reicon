import { useState, useEffect, useMemo, useDeferredValue, useCallback, useRef } from 'react';
import { useSemanticIconSearch } from '@/hooks/useIconSearch';
import { useSearchParams, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import IconsHelmet from './IconsHelmet';
import IconSearchBar from './IconSearchBar';
import IconCount from './IconCount';
import IconGrid from './IconGrid';
import LoadingScreen from '@/components/ui/LoadingScreen';
import { loadIconData } from '@/lib/icon-data';
import { waitForReicon } from '@/lib/reicon-loader';
import { formatVariantLabel, isProVariant, normalizeProVariant } from '@/lib/proApi';
import { preloadProPreviews } from '@/lib/proPreviewPreload';
import { SortOption } from '@/components/ui/DesktopFilterDropdown';
import { track } from '@/lib/analytics';

const LS_ICONS = 'reicon-icons-cache';
const LS_MAP = 'reicon-map-cache';
const DRAFT_QUERY_KEY = 'reicon_last_query_draft';
const SCROLL_STORAGE_KEY = 'reicon_last_icons_scroll';
const SIDEBAR_COLLAPSED_KEY = 'reicon_sidebar_collapsed';

const STANDARD_SIZE_IDS = new Set(['24', '32', '40', '48']);
const BATCH_SIZE = 144;

function arraysEqual(a: string[], b: string[]): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function recordsEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  if (a === b) return true;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (const key of keysA) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function getValidSizeId(raw: string | null): string {
  if (!raw) return 'all';
  return STANDARD_SIZE_IDS.has(raw) ? raw : 'all';
}

function loadCache(): { icons: string[]; categoryMap: Record<string, string> } {
  try {
    const i = localStorage.getItem(LS_ICONS);
    const m = localStorage.getItem(LS_MAP);
    return {
      icons: i ? JSON.parse(i) : [],
      categoryMap: m ? JSON.parse(m) : {},
    };
  } catch {
    return { icons: [], categoryMap: {} };
  }
}

function saveCache(icons: string[], categoryMap: Record<string, string>) {
  try {
    localStorage.setItem(LS_ICONS, JSON.stringify(icons));
    localStorage.setItem(LS_MAP, JSON.stringify(categoryMap));
  } catch {}
}

export default function IconsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const navType = useNavigationType();
  const restoreScrollFlag = Boolean((location.state as { restoreScroll?: boolean } | null)?.restoreScroll);
  const isBackReturn = navType === 'POP' || restoreScrollFlag;
  const shouldRestoreScrollRef = useRef(isBackReturn);

  const cached = useMemo(() => loadCache(), []);
  const [allIcons, setAllIcons] = useState<string[]>(() => cached.icons);
  const urlInitialQuery = searchParams.get('q') || searchParams.get('search') || '';
  const [searchQuery, setSearchQuery] = useState(() => {
    if (isBackReturn) {
      try {
        const draft = sessionStorage.getItem(DRAFT_QUERY_KEY);
        if (draft !== null) return draft;
      } catch {}
    }
    return urlInitialQuery;
  });
  const searchQueryRef = useRef(searchQuery);
  searchQueryRef.current = searchQuery;
  const lastSyncedQRef = useRef(urlInitialQuery);

  const getSetFromLocation = useCallback(() => {
    return searchParams.get('category') || searchParams.get('set') || 'all';
  }, [searchParams]);

  const initialSet = getSetFromLocation();
  const resolveStyleFromWeight = useCallback((rawWeight: string | null) => {
    const w = rawWeight?.toLowerCase();
    if (w === 'filled') return 'Filled';
    if (w && isProVariant(w)) return formatVariantLabel(w);
    return 'Outline';
  }, []);

  const initialStyle = useMemo(
    () => resolveStyleFromWeight(searchParams.get('weight')),
    [searchParams, resolveStyleFromWeight]
  );

  const [activeSet, setActiveSet] = useState(initialSet);
  const [activeStyle, setActiveStyle] = useState(initialStyle);
  const [activeSize, setActiveSize] = useState(() => getValidSizeId(searchParams.get('size')));
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>(() => cached.categoryMap);
  const [ready, setReady] = useState(() => cached.icons.length > 0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const initialSort = (searchParams.get('sort')?.toLowerCase() === 'za' ? 'za' : 'az') as SortOption;
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(sidebarCollapsed));
    } catch {}
  }, [sidebarCollapsed]);

  const handleSidebarClose = useCallback(() => setSidebarOpen(false), []);

  const handleSizeChange = useCallback((sizeId: string) => {
    setActiveSize(sizeId);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (sizeId === 'all') {
        next.delete('size');
      } else {
        next.set('size', sizeId);
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleSortChange = useCallback((newSort: SortOption) => {
    setSortBy(newSort);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (newSort === 'za') {
        next.set('sort', 'za');
      } else {
        next.delete('sort');
      }
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleSearchClear = useCallback(() => {
    lastSyncedQRef.current = '';
    setSearchQuery('');
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('q');
      next.delete('search');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleSelectPrediction = useCallback((word: string) => {
    lastSyncedQRef.current = word;
    setSearchQuery(word);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('q', word);
      next.delete('search');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const handleStyleChange = (style: string) => {
    setActiveStyle(style);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('weight', style.toLowerCase());
    setSearchParams(newParams, { replace: true });
  };

  const handleSetChange = (set: string) => {
    const currentQ = searchQueryRef.current.trim();
    lastSyncedQRef.current = currentQ;

    const nextSize = getValidSizeId(activeSize);
    if (nextSize !== activeSize) {
      setActiveSize(nextSize);
    }

    const newParams = new URLSearchParams();
    if (currentQ) newParams.set('q', currentQ);
    if (sortBy === 'za') newParams.set('sort', 'za');
    if (nextSize !== 'all') newParams.set('size', nextSize);

    const w = searchParams.get('weight')?.toLowerCase();
    const weightParam = w === 'filled' || (w && isProVariant(w))
      ? w
      : activeStyle !== 'Outline'
      ? activeStyle.toLowerCase()
      : null;
    if (weightParam) newParams.set('weight', weightParam);

    setActiveSet(set);
    if (set !== 'all' && set !== 'ui') {
      newParams.set('category', set);
    }

    try {
      sessionStorage.removeItem(SCROLL_STORAGE_KEY);
    } catch {}
    window.scrollTo(0, 0);

    const query = newParams.toString();
    navigate(`/icons${query ? `?${query}` : ''}`);
  };

  useEffect(() => {
    const newStyle = resolveStyleFromWeight(searchParams.get('weight'));
    setActiveStyle((prev) => (prev !== newStyle ? newStyle : prev));

    const nextSet = getSetFromLocation();
    setActiveSet((prev) => (prev !== nextSet ? nextSet : prev));

    const urlQ = searchParams.get('q') || searchParams.get('search') || '';
    if (urlQ !== lastSyncedQRef.current) {
      lastSyncedQRef.current = urlQ;
      setSearchQuery(urlQ);
    }

    const urlSort = (searchParams.get('sort')?.toLowerCase() === 'za' ? 'za' : 'az') as SortOption;
    setSortBy((prev) => (prev !== urlSort ? urlSort : prev));

    const urlSize = getValidSizeId(searchParams.get('size'));
    setActiveSize((prev) => (prev !== urlSize ? urlSize : prev));
  }, [searchParams, getSetFromLocation]);

  // Persist unsynced draft query within the debounce window for back navigation
  useEffect(() => {
    try {
      const trimmed = searchQuery.trim();
      const urlQ = (searchParams.get('q') || searchParams.get('search') || '').trim();
      if (trimmed !== urlQ) {
        sessionStorage.setItem(DRAFT_QUERY_KEY, searchQuery);
      } else {
        sessionStorage.removeItem(DRAFT_QUERY_KEY);
      }
    } catch {}
  }, [searchQuery, searchParams]);

  // Persist current route with full query in sessionStorage for detail back navigation
  useEffect(() => {
    try {
      const p = new URLSearchParams(searchParams);
      const q = searchQuery.trim();
      if (q) p.set('q', q);
      else { p.delete('q'); p.delete('search'); }
      if (activeSize && activeSize !== 'all') p.set('size', activeSize);
      else p.delete('size');
      p.delete('color');
      const qs = p.toString();
      sessionStorage.setItem('reicon_last_icons_url', qs ? `${location.pathname}?${qs}` : location.pathname);
    } catch {}
  }, [searchQuery, activeSize, location.pathname, searchParams]);

  // Load Reicon UI icons
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [iconData] = await Promise.all([loadIconData(), waitForReicon()]);
        if (cancelled) return;
        const newCatMap: Record<string, string> = {};
        if (iconData?.searchIndex) {
          for (const entry of iconData.searchIndex) {
            newCatMap[entry.n] = entry.c;
          }
        }
        if (window.Reicon?.categoryMap) {
          Object.assign(newCatMap, window.Reicon.categoryMap);
        }
        setCategoryMap((prev) => (recordsEqual(prev, newCatMap) ? prev : newCatMap));

        const nextIcons =
          window.Reicon?.icons && window.Reicon.icons.length > 0
            ? window.Reicon.icons
            : iconData?.searchIndex
            ? iconData.searchIndex.map((e) => e.n)
            : null;
        if (nextIcons) {
          setAllIcons((prev) => (arraysEqual(prev, nextIcons) ? prev : nextIcons));
          saveCache(nextIcons, newCatMap);
        }
        setReady(true);
      } catch {
        if (!cancelled) setLoadError('Failed to load icon data');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const deferredQuery = useDeferredValue(searchQuery);
  const { results: searchResults, predictions } = useSemanticIconSearch(deferredQuery, 500);
  const lastTrackedSearch = useRef('');

  // Debounced URL sync: only updates URL 300ms after user pauses typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchQuery.trim();
      const currentQ = searchParams.get('q') || searchParams.get('search') || '';
      if (trimmed !== currentQ) {
        lastSyncedQRef.current = trimmed;
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (trimmed) {
            next.set('q', trimmed);
            next.delete('search');
          } else {
            next.delete('q');
            next.delete('search');
          }
          return next;
        }, { replace: true });
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchQuery, searchParams, setSearchParams]);

  useEffect(() => {
    const q = deferredQuery.trim();
    if (q.length < 2 || q === lastTrackedSearch.current) return;
    const timer = window.setTimeout(() => {
      lastTrackedSearch.current = q;
      track('icon_search', { search_term: q });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [deferredQuery]);

  const filteredIcons = useMemo(() => {
    let icons = allIcons;
    if (activeSet !== 'all' && activeSet !== 'ui') {
      if (Object.keys(categoryMap).length > 0) {
        icons = icons.filter((name) => categoryMap[name] === activeSet);
      }
    }
    const q = deferredQuery.trim().toLowerCase();
    if (q) {
      const ranked = new Map(searchResults.map((r, i) => [r.name, i]));
      icons = icons
        .filter((name) => ranked.has(name))
        .sort((a, b) => (ranked.get(a) ?? Infinity) - (ranked.get(b) ?? Infinity));
    }
    return icons;
  }, [deferredQuery, allIcons, activeSet, categoryMap, searchResults]);

  const sortedIcons = useMemo(() => {
    const q = deferredQuery.trim();
    if (q) {
      if (sortBy === 'za') return [...filteredIcons].reverse();
      return filteredIcons;
    }
    if (sortBy === 'za') return [...filteredIcons].sort((a, b) => b.localeCompare(a));
    return [...filteredIcons].sort((a, b) => a.localeCompare(b));
  }, [filteredIcons, sortBy, deferredQuery]);

  useEffect(() => {
    if (window.Reicon?.preload && sortedIcons.length > 0) {
      window.Reicon.preload(sortedIcons.slice(0, BATCH_SIZE));
    }
  }, [sortedIcons]);

  const displaySize = activeSize === 'all' ? 40 : (parseInt(activeSize, 10) || 40);
  const displayWeight = activeStyle.toLowerCase();
  const gridFilterKey = `ui:${activeSet}:${activeStyle}:${sortBy}:${deferredQuery.trim()}`;

  useEffect(() => {
    const proVariant = normalizeProVariant(activeStyle);
    if (proVariant) {
      preloadProPreviews(proVariant, activeSet).catch(() => {});
    }
  }, [activeStyle, activeSet]);

  // Save window scroll while browsing icons
  useEffect(() => {
    let rafId: number | null = null;
    const handleScroll = () => {
      if (shouldRestoreScrollRef.current) return;
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        if (shouldRestoreScrollRef.current) return;
        try {
          sessionStorage.setItem(
            SCROLL_STORAGE_KEY,
            JSON.stringify({ path: location.pathname, y: window.scrollY || 0 })
          );
        } catch {}
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  // Restore window scroll once ready is true on POP / restoreScroll return
  useEffect(() => {
    if (!ready || !shouldRestoreScrollRef.current) return;
    shouldRestoreScrollRef.current = false;
    try {
      const raw = sessionStorage.getItem(SCROLL_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { path?: string; y?: number };
      if (parsed.path === location.pathname && typeof parsed.y === 'number' && parsed.y > 0) {
        const targetY = parsed.y;
        requestAnimationFrame(() => {
          window.scrollTo(0, targetY);
        });
      }
    } catch {}
  }, [ready, location.pathname]);

  if (loadError) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4">
        <p className="text-red-400 text-sm">{loadError}</p>
        <button onClick={() => window.location.reload()} className="text-sm text-[#9B8AFB] hover:underline cursor-pointer">Retry</button>
      </div>
    );
  }

  if (!ready && allIcons.length === 0) {
    return <LoadingScreen />;
  }

  return (
    <div className="flex-1">
      <IconsHelmet />

      <div className="max-w-[1240px] mx-auto w-full flex flex-1 pt-2 md:pt-4 px-5 md:px-10">
        <Sidebar
          activeSet={activeSet}
          onSetChange={handleSetChange}
          activeStyle={activeStyle}
          onStyleChange={handleStyleChange}
          activeSize={activeSize}
          onSizeChange={handleSizeChange}
          isOpen={sidebarOpen}
          onClose={handleSidebarClose}
          collapsed={sidebarCollapsed}
        />

        <main className={`flex-1 pb-4 md:pb-6 px-0 md:pr-0 ${sidebarCollapsed ? 'md:pl-0' : 'md:pl-6'} transition-all duration-300 ease-in-out`}>
          <div className="sticky top-[var(--site-header-height,102px)] z-20 bg-bg-base pt-0 pb-1 before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-[var(--site-header-height,102px)] before:bg-bg-base">
            <IconSearchBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onFilterClick={() => setSidebarOpen(true)}
              isCollapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
              sortBy={sortBy}
              onSortChange={handleSortChange}
              predictions={predictions}
              onSelectPrediction={handleSelectPrediction}
            />

            <IconCount count={sortedIcons.length} ready={ready} />
          </div>

          <IconGrid
            filteredIcons={sortedIcons}
            categoryMap={categoryMap}
            activeStyle={activeStyle}
            displaySize={displaySize}
            displayWeight={displayWeight}
            ready={ready}
            filterKey={gridFilterKey}
            searchQuery={searchQuery}
            onSearchClear={handleSearchClear}
          />
        </main>
      </div>
    </div>
  );
}
