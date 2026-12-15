import React, { useEffect, useRef, useState } from 'react';
import { subscribeIcons } from '@/utils/iconDataLoader';
import { loadIconData } from '@/lib/icon-data';
import { PRO_VARIANTS, formatVariantLabel } from '@/lib/proApi';
import './sidebar.css';

const SIDEBAR_EXPANDED_KEY = 'reicon_sidebar_expanded';
const SIDEBAR_SCROLL_KEY = 'reicon_sidebar_scroll';

interface SidebarProps {
  activeSet: string;
  onSetChange: (set: string) => void;
  activeStyle: string;
  onStyleChange: (style: string) => void;
  activeSize: string;
  onSizeChange: (size: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
}

interface SetDefinition {
  id: string;
  label: string;
  expandable?: boolean;
  path?: string;
}

const DEFAULT_UI_CATEGORIES = [
  'arrows',
  'arrows-action',
  'astronomy',
  'building',
  'business',
  'call',
  'devices',
  'faces',
  'files',
  'folders',
  'food',
  'hands',
  'home',
  'it',
  'like',
  'list',
  'logos',
  'map',
  'medicine',
  'messages',
  'money',
  'nature',
  'notes',
  'notifications',
  'parts',
  'school',
  'search',
  'security',
  'settings',
  'shopping',
  'sports',
  'text-formatting',
  'time',
  'tools',
  'transport',
  'ui',
  'users',
  'video',
  'weather',
];

const SETS: SetDefinition[] = [
  { id: 'ui', label: 'UI', expandable: true, path: '/icons' },
];

interface StyleOptionItem {
  id: string;
  label: string;
  value: string;
  iconType?: 'circle' | 'fill';
  isPro?: boolean;
}

const STYLE_OPTIONS_LIST: StyleOptionItem[] = [
  { id: 'Outline', label: 'Outline', value: 'Outline', iconType: 'circle' },
  { id: 'Filled', label: 'Filled', value: 'Filled', iconType: 'fill' },
  ...PRO_VARIANTS.map((variant) => {
    const label = formatVariantLabel(variant);
    return { id: label, label, value: label, isPro: true };
  }),
];

interface SizeOptionItem {
  id: string;
  label: string;
  value: string;
}

const SIZE_OPTIONS_LIST: SizeOptionItem[] = [
  { id: 'all', label: 'All', value: 'all' },
  { id: '24', label: '24px', value: '24' },
  { id: '32', label: '32px', value: '32' },
  { id: '40', label: '40px', value: '40' },
  { id: '48', label: '48px', value: '48' },
];

function formatCategoryName(name: string) {
  const lower = name.toLowerCase();
  if (lower === 'ui') return 'UI';
  if (lower === 'it') return 'IT';
  if (lower === 'newicons') return 'New Icons';
  if (lower === 'ar/vr') return 'AR/VR';
  return name
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function Sidebar({
  activeSet,
  onSetChange,
  activeStyle,
  onStyleChange,
  activeSize,
  onSizeChange,
  isOpen = false,
  onClose,
  collapsed = false,
}: SidebarProps) {
  const [uiCategories, setUiCategories] = useState<string[]>(DEFAULT_UI_CATEGORIES);
  const [expandedSets, setExpandedSets] = useState<Record<string, boolean>>(() => {
    try {
      const saved = sessionStorage.getItem(SIDEBAR_EXPANDED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && typeof parsed.ui === 'boolean') {
          return { ui: parsed.ui };
        }
      }
    } catch {}
    return { ui: true };
  });
  const desktopScrollRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    try {
      sessionStorage.setItem(SIDEBAR_EXPANDED_KEY, JSON.stringify(expandedSets));
    } catch {}
  }, [expandedSets]);

  // Restore desktop sidebar scroll position on mount
  useEffect(() => {
    const el = desktopScrollRef.current;
    if (!el) return;
    try {
      const saved = sessionStorage.getItem(SIDEBAR_SCROLL_KEY);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!Number.isNaN(parsed) && parsed > 0) {
          el.scrollTop = parsed;
        }
      }
    } catch {}
  }, []);

  // Mobile drawer Escape key & scroll lock (without body overflow:hidden so sticky header stays intact)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.();
      }
    };
    const preventBgScroll = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.reicon-sidebar-drawer')) {
        return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('touchmove', preventBgScroll, { passive: false });
    document.addEventListener('wheel', preventBgScroll, { passive: false });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('touchmove', preventBgScroll);
      document.removeEventListener('wheel', preventBgScroll);
    };
  }, [isOpen]);

  const resolvedSizeId = SIZE_OPTIONS_LIST.some((s) => s.id === activeSize) ? activeSize : 'all';

  useEffect(() => {
    function loadCategories() {
      const win = window as any;
      if (win.Reicon?.categories && Array.isArray(win.Reicon.categories) && win.Reicon.categories.length > 0) {
        setUiCategories(win.Reicon.categories);
      } else if (win.Reicon?.categoryMap && Object.keys(win.Reicon.categoryMap).length > 0) {
        const unique = Array.from(new Set(Object.values(win.Reicon.categoryMap) as string[])).sort();
        setUiCategories(unique);
      }
    }
    loadCategories();
    loadIconData().then((data) => {
      if (data?.searchIndex) {
        const unique = Array.from(new Set(data.searchIndex.map((x) => x.c).filter(Boolean))).sort();
        if (unique.length > 0) {
          setUiCategories(unique);
        }
      }
    }).catch(() => {});

    const unsub = subscribeIcons(loadCategories);
    return () => unsub();
  }, []);

  const toggleExpand = (setId: string) => {
    setExpandedSets((prev) => ({
      ...prev,
      [setId]: !prev[setId],
    }));
  };

  const handleDesktopSidebarScroll = (e: React.UIEvent<HTMLDivElement>) => {
    try {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(e.currentTarget.scrollTop));
    } catch {}
  };

  const renderSetsList = () => (
    <div className="flex flex-col">
      <div className="flex flex-col gap-1">
        {SETS.map((set) => {
          const isExpanded = Boolean(expandedSets[set.id]);
          const isSelected = activeSet === 'ui' || activeSet === 'all' || uiCategories.includes(activeSet);

          return (
            <div key={set.id} className="flex flex-col">
              <div className={`sidebar-set-btn ${isSelected ? 'active' : ''}`}>
                {set.expandable ? (
                  <button
                    type="button"
                    onClick={() => toggleExpand(set.id)}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${set.label}`}
                    className={`w-5 h-5 flex items-center justify-center shrink-0 cursor-pointer bg-transparent border-0 p-0 transition-colors ${
                      isExpanded || isSelected ? 'text-white' : 'text-[#8f8f8f] hover:text-white'
                    }`}
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      aria-hidden="true"
                      style={{
                        transform: isExpanded ? 'none' : 'rotate(-90deg)',
                        transition: 'transform 150ms ease',
                      }}
                    >
                      <path
                        d="M3 4.5L6 7.5L9 4.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                ) : (
                  <span className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}

                <button
                  type="button"
                  onClick={() => {
                    onSetChange('all');
                    onClose?.();
                  }}
                  className="flex-1 min-w-0 self-stretch flex items-center text-left text-[13px] leading-tight truncate bg-transparent border-0 p-0 text-inherit font-inherit cursor-pointer"
                >
                  <span className="truncate">{set.label}</span>
                </button>
              </div>

              {set.expandable && isExpanded && (
                <div className="flex flex-col gap-0.5 pl-7 pr-1 pt-1 pb-1.5 transition-all">
                  <button
                    type="button"
                    onClick={() => {
                      onSetChange('all');
                      onClose?.();
                    }}
                    className={`sidebar-subcat-btn ${
                      activeSet === 'all' || activeSet === 'ui' ? 'active' : ''
                    }`}
                  >
                    All Categories
                  </button>
                  {uiCategories.map((cat) => {
                    const isCatActive = activeSet === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onSetChange(cat);
                          onClose?.();
                        }}
                        className={`sidebar-subcat-btn ${isCatActive ? 'active' : ''}`}
                      >
                        {formatCategoryName(cat)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderTools = () => (
    <div className="flex flex-col">
      <div className="sidebar-tools-divider" />

      {/* ─── Style Tool Section ─── */}
      <div className="flex flex-col mb-3">
        <div className="sidebar-tool-card">
          {STYLE_OPTIONS_LIST.map((item) => {
            const isChecked = activeStyle === item.value;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStyleChange(item.value)}
                className={`sidebar-tool-btn ${isChecked ? 'active' : ''}`}
              >
                <span className="w-4 h-4 flex items-center justify-center shrink-0">
                  {isChecked && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="text-white"
                    >
                      <path
                        d="M2.5 6.2L4.8 8.5L9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>

                <span className="text-[13px] leading-none select-none flex items-center gap-1.5">
                  {item.label}
                </span>

                <span className="ml-auto flex items-center justify-center shrink-0">
                  {item.isPro && (
                    <span className="px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider rounded-full bg-[var(--pro-tint-bg)] text-[var(--pro-tint-ink)] leading-none select-none">
                      PRO
                    </span>
                  )}
                  {item.iconType === 'circle' && (
                    <span className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0" />
                  )}
                  {item.iconType === 'fill' && (
                    <span className="w-3.5 h-3.5 rounded-full bg-white/60 shrink-0" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Size Tool Section ─── */}
      <div className="flex flex-col">
        <div className="sidebar-tool-card">
          {SIZE_OPTIONS_LIST.map((item) => {
            const isChecked = resolvedSizeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSizeChange(item.id)}
                className={`sidebar-tool-btn ${isChecked ? 'active' : ''}`}
              >
                <span className="w-4 h-4 flex items-center justify-center shrink-0">
                  {isChecked && (
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      className="text-white"
                    >
                      <path
                        d="M2.5 6.2L4.8 8.5L9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>

                <span className="text-[13px] leading-none select-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside
        id="nd-sidebar"
        className={`hidden lg:flex flex-col ${collapsed ? 'is-collapsed' : ''}`}
        data-lenis-prevent
      >
        <div
          ref={desktopScrollRef}
          onScroll={handleDesktopSidebarScroll}
          className="sidebar-scrollable-sets"
        >
          {renderSetsList()}
        </div>

        <div className="sidebar-fixed-tools">
          {renderTools()}
        </div>
      </aside>

      {isOpen && <div onClick={onClose} className="reicon-sidebar-backdrop" aria-hidden />}

      <aside
        className={`reicon-sidebar-drawer ${isOpen ? 'is-open' : ''}`}
        data-lenis-prevent
      >
        <div className="reicon-sidebar-drawer-head">
          <span style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-base)' }}>
            Filters
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="reicon-sidebar-close"
              aria-label="Close sidebar"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                style={{ color: 'var(--text-muted)' }}
              >
                <path
                  d="M12 4L4 12M4 4L12 12"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
        <div className="sidebar-scrollable-sets">
          {renderSetsList()}
        </div>
        <div className="sidebar-fixed-tools">
          {renderTools()}
        </div>
      </aside>
    </>
  );
}

export default React.memo(Sidebar);
