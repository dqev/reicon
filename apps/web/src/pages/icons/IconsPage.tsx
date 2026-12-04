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
import { useDuotoneData } from '@/hooks/useDuotoneData';
import { SortOption } from '@/components/ui/DesktopFilterDropdown';
import type { CustomSvgIcon } from '@/components/ui/CustomSvgCard';
import { getCachedGlassIcons, loadGlassIcons } from '@/lib/glass-icons';
import { getCachedFileIcons, loadFileIcons } from '@/lib/file-icons';
import { warmGlassCache } from '@/utils/glassCache';
import { track } from '@/lib/analytics';

const LS_ICONS = 'reicon-icons-cache';
const LS_MAP = 'reicon-map-cache';
const DRAFT_QUERY_KEY = 'reicon_last_query_draft';
const SCROLL_STORAGE_KEY = 'reicon_last_icons_scroll';
const SIDEBAR_COLLAPSED_KEY = 'reicon_sidebar_collapsed';
const DEFAULT_GLASS_COLOR = '#9B8AFB';

const STANDARD_SIZE_IDS = new Set(['24', '32', '40', '48']);
const FLAG_SIZE_IDS = new Set(['32', '40', '48', '64']);

const BATCH_SIZE = 144;

let flagsDataCache: CustomSvgIcon[] | null = null;
let brandsDataCache: CustomSvgIcon[] | null = null;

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

function getValidSizeId(raw: string | null, isFlags: boolean): string {
  if (!raw) return 'all';
  const validSet = isFlags ? FLAG_SIZE_IDS : STANDARD_SIZE_IDS;
  return validSet.has(raw) ? raw : 'all';
}

function normalizeHexColor(raw: string | null): string {
  if (!raw) return DEFAULT_GLASS_COLOR;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^[0-9a-fA-F]{6}$/.test(trimmed)) return `#${trimmed.toUpperCase()}`;
  return DEFAULT_GLASS_COLOR;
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
  } catch { }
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
    const p = location.pathname.toLowerCase();
    if (p === '/flags') return 'flags';
    if (p === '/brands') return 'social-media';
    if (p === '/file-icons') return 'file-icons';
    const cat = searchParams.get('category') || searchParams.get('set');
    if (p === '/glass') return cat || 'glass';
    return cat || 'all';
  }, [location.pathname, searchParams]);

  const initialSet = getSetFromLocation();
  const initialStyle = useMemo(() => {
    const w = searchParams.get('weight')?.toLowerCase();
    if (w === 'filled') return 'Filled';
    if (w === 'duotone') return 'Duotone';
    return 'Outline';
  }, [searchParams]);

  const [activeSet, setActiveSet] = useState(initialSet);
  const [activeStyle, setActiveStyle] = useState(initialStyle);
  const [activeSize, setActiveSize] = useState(() =>
    getValidSizeId(searchParams.get('size'), initialSet === 'flags')
  );
  const initialColor = normalizeHexColor(searchParams.get('color'));
  const [glassColor, setGlassColor] = useState(initialColor);
  const lastSyncedColorRef = useRef(initialColor);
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

  // Custom icon sets (Flags, Brands, File Icons, and Glass) initialized from synchronous caches
  const [flagsData, setFlagsData] = useState<CustomSvgIcon[] | null>(() => flagsDataCache);
  const [brandsData, setBrandsData] = useState<CustomSvgIcon[] | null>(() => brandsDataCache);
  const [glassData, setGlassData] = useState<CustomSvgIcon[] | null>(() => getCachedGlassIcons());
  const [fileData, setFileData] = useState<CustomSvgIcon[] | null>(() => getCachedFileIcons());
  const [customLoading, setCustomLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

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

  const handleIconCopy = useCallback((name: string) => {
    showToast(`${name} SVG copied!`);
  }, [showToast]);

  const isGlassRoute = location.pathname.toLowerCase() === '/glass';
  const isGlass = activeSet === 'glass' || isGlassRoute;
  const isCustomSet =
    activeSet === 'flags' ||
    activeSet === 'social-media' ||
    activeSet === 'file-icons' ||
    isGlass;

  const handleStyleChange = (style: string) => {
    setActiveStyle(style);
    const newParams = new URLSearchParams(searchParams);
    newParams.set('weight', style.toLowerCase());
    setSearchParams(newParams, { replace: true });
  };

  const handleSetChange = (set: string, source: 'ui' | 'glass' = isGlassRoute ? 'glass' : 'ui') => {
    const currentQ = searchQueryRef.current.trim();
    lastSyncedQRef.current = currentQ;

    const targetIsFlags = set === 'flags';
    const targetIsBrands = set === 'social-media';
    const targetIsFileIcons = set === 'file-icons';
    const targetIsGlass =
      set === 'glass' || (source === 'glass' && !targetIsFlags && !targetIsBrands && !targetIsFileIcons);
    const targetIsCustom = targetIsFlags || targetIsBrands || targetIsFileIcons || targetIsGlass;

    const nextSize = getValidSizeId(activeSize, targetIsFlags);
    if (nextSize !== activeSize) {
      setActiveSize(nextSize);
    }

    const newParams = new URLSearchParams();
    if (currentQ) newParams.set('q', currentQ);
    if (sortBy === 'za') newParams.set('sort', 'za');
    if (nextSize !== 'all') newParams.set('size', nextSize);

    if (!targetIsCustom) {
      const w = searchParams.get('weight') || (activeStyle !== 'Outline' ? activeStyle.toLowerCase() : null);
      if (w) newParams.set('weight', w);
    }

    if (targetIsGlass) {
      const normalizedColor = normalizeHexColor(glassColor);
      if (normalizedColor !== DEFAULT_GLASS_COLOR) {
        newParams.set('color', normalizedColor);
      }
    }

    let basePath = '/icons';
    if (targetIsFlags) {
      basePath = '/flags';
      setActiveSet('flags');
    } else if (targetIsBrands) {
      basePath = '/brands';
      setActiveSet('social-media');
    } else if (targetIsFileIcons) {
      basePath = '/file-icons';
      setActiveSet('file-icons');
    } else if (targetIsGlass) {
      basePath = '/glass';
      setActiveSet(set === 'all' || set === 'ui' ? 'glass' : set);
      if (set !== 'all' && set !== 'ui' && set !== 'glass') {
        newParams.set('category', set);
      }
    } else {
      basePath = '/icons';
      setActiveSet(set);
      if (set !== 'all' && set !== 'ui') {
        newParams.set('category', set);
      }
    }

    try {
      sessionStorage.removeItem(SCROLL_STORAGE_KEY);
    } catch {}
    window.scrollTo(0, 0);

    const query = newParams.toString();
    navigate(`${basePath}${query ? `?${query}` : ''}`);
  };

  const { duotoneMap, loading: duotoneLoading } = useDuotoneData(activeStyle);

  useEffect(() => {
    const w = searchParams.get('weight')?.toLowerCase();
    const newStyle = w === 'filled' ? 'Filled' : w === 'duotone' ? 'Duotone' : 'Outline';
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

    const urlSize = getValidSizeId(searchParams.get('size'), nextSet === 'flags');
    setActiveSize((prev) => (prev !== urlSize ? urlSize : prev));

    const urlColor = normalizeHexColor(searchParams.get('color'));
    if (urlColor !== lastSyncedColorRef.current) {
      lastSyncedColorRef.current = urlColor;
      setGlassColor(urlColor);
    }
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

  // Debounced URL sync for Glass color (?color=)
  useEffect(() => {
    if (!isGlass) return;
    const timer = window.setTimeout(() => {
      const normalized = normalizeHexColor(glassColor);
      const currentUrlColor = normalizeHexColor(searchParams.get('color'));
      if (normalized !== currentUrlColor) {
        lastSyncedColorRef.current = normalized;
        setSearchParams((prev) => {
          const next = new URLSearchParams(prev);
          if (normalized === DEFAULT_GLASS_COLOR) {
            next.delete('color');
          } else {
            next.set('color', normalized);
          }
          return next;
        }, { replace: true });
      }
    }, 150);
    return () => window.clearTimeout(timer);
  }, [glassColor, isGlass, searchParams, setSearchParams]);

  // Persist current route with full query in sessionStorage for detail back navigation
  useEffect(() => {
    try {
      const p = new URLSearchParams(searchParams);
      const q = searchQuery.trim();
      if (q) p.set('q', q);
      else { p.delete('q'); p.delete('search'); }
      if (activeSize && activeSize !== 'all') p.set('size', activeSize);
      else p.delete('size');
      if (isGlass) {
        const normalized = normalizeHexColor(glassColor);
        if (normalized !== DEFAULT_GLASS_COLOR) p.set('color', normalized);
        else p.delete('color');
      } else {
        p.delete('color');
      }
      const qs = p.toString();
      sessionStorage.setItem('reicon_last_icons_url', qs ? `${location.pathname}?${qs}` : location.pathname);
    } catch {}
  }, [searchQuery, activeSize, glassColor, isGlass, location.pathname, searchParams]);

  // Redirect legacy or query-based /icons?category=flags to /flags, social-media to /brands, glass to /glass
  useEffect(() => {
    const cat = (searchParams.get('category') || searchParams.get('set'))?.toLowerCase();
    if (cat === 'flags' || cat === 'flag') {
      navigate('/flags', { replace: true });
    } else if (cat === 'social-media' || cat === 'brands' || cat === 'brand') {
      navigate('/brands', { replace: true });
    } else if (cat === 'glass') {
      navigate('/glass', { replace: true });
    }
  }, [searchParams, navigate]);

  // Load normal Reicon icons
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

  // Lazy-load custom datasets (Flags / Brands / File Icons / Glass) on demand
  useEffect(() => {
    if (activeSet === 'flags' && !flagsData) {
      if (flagsDataCache) {
        setFlagsData(flagsDataCache);
        return;
      }
      setCustomLoading(true);
      import('@/data/flag.json')
        .then((mod) => {
          const list = (mod.default?.icons || (mod as any).icons || []) as CustomSvgIcon[];
          flagsDataCache = list;
          setFlagsData(list);
          setCustomLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load flags:', err);
          setCustomLoading(false);
        });
    } else if (activeSet === 'social-media' && !brandsData) {
      if (brandsDataCache) {
        setBrandsData(brandsDataCache);
        return;
      }
      setCustomLoading(true);
      import('@/data/brands.json')
        .then((mod) => {
          const list = (mod.default?.icons || (mod as any).icons || []) as CustomSvgIcon[];
          brandsDataCache = list;
          setBrandsData(list);
          setCustomLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load brands:', err);
          setCustomLoading(false);
        });
    } else if (activeSet === 'file-icons' && !fileData) {
      setCustomLoading(true);
      loadFileIcons()
        .then((list) => {
          setFileData(list);
          setCustomLoading(false);
        })
        .catch((err) => {
          console.error('Failed to load file icons:', err);
          setCustomLoading(false);
        });
    } else if (isGlass && !glassData) {
      setCustomLoading(true);
      loadGlassIcons()
        .then((list) => {
          setGlassData(list);
          setCustomLoading(false);
          warmGlassCache(list, glassColor, displaySize, 120);
        })
        .catch((err) => {
          console.error('Failed to load glass icons:', err);
          setCustomLoading(false);
        });
    }
  }, [activeSet, isGlass, flagsData, brandsData, fileData, glassData]);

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

  // Filter normal icons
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

  // Filter & sort custom icons (Flags, Brands, Glass)
  const filteredCustomIcons = useMemo(() => {
    if (!isCustomSet) return null;
    const source =
      activeSet === 'flags'
        ? (flagsData || [])
        : isGlass
        ? (glassData || [])
        : activeSet === 'file-icons'
        ? (fileData || [])
        : (brandsData || []);
    const q = deferredQuery.trim().toLowerCase();
    let list = source;

    if (isGlass && activeSet !== 'glass' && activeSet !== 'all') {
      const catTarget = activeSet.toLowerCase();
      list = list.filter((icon) => {
        const c = (icon as any).category?.toLowerCase() || '';
        return c === catTarget || c.replace(/[^a-z0-9]+/g, '-') === catTarget;
      });
    }

    if (q) {
      const predWords = predictions.map((p) => p.word.toLowerCase());
      list = list.filter((icon) => {
        const nameMatch = icon.name.toLowerCase().includes(q);
        const tagsMatch = icon.tags ? icon.tags.toLowerCase().includes(q) : false;
        const urlMatch = icon.url ? icon.url.toLowerCase().includes(q) : false;
        if (nameMatch || tagsMatch || urlMatch) return true;
        return predWords.some((w) => icon.name.toLowerCase().includes(w) || (icon.tags ? icon.tags.toLowerCase().includes(w) : false));
      });
    }
    if (sortBy === 'za') {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return [...list].sort((a, b) => a.name.localeCompare(b.name));
  }, [isCustomSet, isGlass, activeSet, flagsData, brandsData, fileData, glassData, deferredQuery, sortBy, predictions]);

  useEffect(() => {
    if (window.Reicon?.preload && sortedIcons.length > 0 && !isCustomSet) {
      window.Reicon.preload(sortedIcons.slice(0, BATCH_SIZE));
    }
  }, [sortedIcons, isCustomSet]);

  const displaySize = activeSize === 'all' ? 40 : (parseInt(activeSize, 10) || 40);
  const displayWeight = activeStyle === 'Filled' ? 'filled' : 'outline';

  const customDataReady = isGlass
    ? glassData !== null
    : activeSet === 'flags'
    ? flagsData !== null
    : activeSet === 'social-media'
    ? brandsData !== null
    : activeSet === 'file-icons'
    ? fileData !== null
    : true;
  const isReady = isCustomSet ? (!customLoading && customDataReady) : ready;
  const currentCount = isCustomSet
    ? (filteredCustomIcons ? filteredCustomIcons.length : 0)
    : sortedIcons.length;
  const gridFilterKey = `${isGlass ? 'glass' : 'ui'}:${activeSet}:${activeStyle}:${sortBy}:${deferredQuery.trim()}`;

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

  // Restore window scroll once isReady is true on POP / restoreScroll return
  useEffect(() => {
    if (!isReady || !shouldRestoreScrollRef.current) return;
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
  }, [isReady, location.pathname]);

  if (loadError) {
    return (
      <div className="min-h-screen bg-bg-base flex flex-col items-center justify-center gap-4">
        <p className="text-red-400 text-sm">{loadError}</p>
        <button onClick={() => window.location.reload()} className="text-sm text-[#9B8AFB] hover:underline cursor-pointer">Retry</button>
      </div>
    );
  }

  if (!ready && allIcons.length === 0 && !isCustomSet) {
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
          activeColor={glassColor}
          onColorChange={setGlassColor}
          isOpen={sidebarOpen}
          onClose={handleSidebarClose}
          collapsed={sidebarCollapsed}
          glassRoute={isGlassRoute}
        />

        <main className={`flex-1 pb-4 md:pb-6 px-0 md:pr-0 ${sidebarCollapsed ? 'md:pl-0' : 'md:pl-6'} transition-all duration-300 ease-in-out`}>
          <div className="sticky top-[68px] z-20 bg-bg-base pt-0 pb-1 before:content-[''] before:absolute before:bottom-full before:left-0 before:right-0 before:h-[68px] before:bg-bg-base">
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

            <IconCount count={currentCount} ready={isReady} />
          </div>

          <IconGrid
            filteredIcons={sortedIcons}
            customIcons={isCustomSet ? filteredCustomIcons : null}
            customSetType={
              activeSet === 'flags'
                ? 'flag'
                : isGlass
                ? 'glass'
                : activeSet === 'file-icons'
                ? 'file'
                : 'brand'
            }
            glassColor={glassColor}
            activeStyle={activeStyle}
            displaySize={displaySize}
            displayWeight={displayWeight}
            ready={isReady}
            filterKey={gridFilterKey}
            searchQuery={searchQuery}
            onSearchClear={handleSearchClear}
            duotoneMap={duotoneMap}
            duotoneLoading={duotoneLoading}
            onIconCopy={handleIconCopy}
          />
        </main>
      </div>

      {/* Floating Copy Feedback Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-[#1f1f1f]/95 backdrop-blur-md text-white text-xs font-medium rounded-xl border border-white/[0.12] shadow-2xl shadow-black/80 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span className="w-2 h-2 rounded-full bg-[#9B8AFB]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
