import React, { useEffect, useRef, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { subscribeIcons } from '@/utils/iconDataLoader';
import { loadIconData } from '@/lib/icon-data';
import './sidebar.css';

const SIDEBAR_EXPANDED_KEY = 'reicon_sidebar_expanded';
const SIDEBAR_SCROLL_KEY = 'reicon_sidebar_scroll';

interface SidebarProps {
  activeSet: string;
  onSetChange: (set: string, source?: 'ui' | 'glass') => void;
  activeStyle: string;
  onStyleChange: (style: string) => void;
  activeSize: string;
  onSizeChange: (size: string) => void;
  activeColor?: string;
  onColorChange?: (color: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
  glassRoute?: boolean;
}

interface SetDefinition {
  id: string;
  label: string;
  expandable?: boolean;
  categories?: string[];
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
  { id: 'glass', label: 'Glass', expandable: true, path: '/glass' },
  { id: 'file-icons', label: 'File Icons', path: '/file-icons' },
  { id: 'flags', label: 'Flags', path: '/flags' },
  { id: 'social-media', label: 'Social Media', path: '/brands' },
];

interface StyleOptionItem {
  id: string;
  label: string;
  value: string;
  iconType?: 'circle' | 'fill' | 'duotone';
  isBeta?: boolean;
}

const STYLE_OPTIONS_LIST: StyleOptionItem[] = [
  { id: 'Outline', label: 'Outline', value: 'Outline', iconType: 'circle' },
  { id: 'Filled', label: 'Filled', value: 'Filled', iconType: 'fill' },
  { id: 'Duotone', label: 'Duotone', value: 'Duotone', iconType: 'duotone', isBeta: true },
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

const FLAG_SIZE_OPTIONS_LIST: SizeOptionItem[] = [
  { id: 'all', label: 'All', value: 'all' },
  { id: '32', label: '32px', value: '32' },
  { id: '40', label: '40px', value: '40' },
  { id: '48', label: '48px', value: '48' },
  { id: '64', label: '64px', value: '64' },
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
  activeColor = '#9B8AFB',
  onColorChange,
  isOpen = false,
  onClose,
  collapsed = false,
  glassRoute = false,
}: SidebarProps) {
  const [uiCategories, setUiCategories] = useState<string[]>(DEFAULT_UI_CATEGORIES);
  const [expandedSets, setExpandedSets] = useState<Record<string, boolean>>(() => {
    try {
      const saved = sessionStorage.getItem(SIDEBAR_EXPANDED_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    if (glassRoute || activeSet === 'glass') {
      return { glass: true };
    }
    return { ui: true };
  });
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const [hexInput, setHexInput] = useState(activeColor || '#9B8AFB');
  const desktopScrollRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setHexInput(activeColor || '#9B8AFB');
  }, [activeColor]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SIDEBAR_EXPANDED_KEY, JSON.stringify(expandedSets));
    } catch {}
  }, [expandedSets]);

  const currentGroup: 'ui' | 'glass' | 'other' =
    glassRoute || activeSet === 'glass'
      ? 'glass'
      : activeSet === 'ui' || activeSet === 'all' || uiCategories.includes(activeSet)
      ? 'ui'
      : 'other';
  const prevGroupRef = useRef(currentGroup);

  useEffect(() => {
    if (prevGroupRef.current !== currentGroup) {
      prevGroupRef.current = currentGroup;
      if (currentGroup === 'glass') {
        setExpandedSets((prev) => (prev.glass ? prev : { ...prev, glass: true }));
      } else if (currentGroup === 'ui') {
        setExpandedSets((prev) => (prev.ui ? prev : { ...prev, ui: true }));
      }
    }
  }, [currentGroup]);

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

  // Mobile drawer Escape key & body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Close color picker popover on Escape
  useEffect(() => {
    if (!isColorPickerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsColorPickerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isColorPickerOpen]);

  const isFlagsSet = activeSet === 'flags';
  const sizeOptions = isFlagsSet ? FLAG_SIZE_OPTIONS_LIST : SIZE_OPTIONS_LIST;
  const resolvedSizeId = sizeOptions.some((s) => s.id === activeSize) ? activeSize : 'all';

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

  const handleSetClick = (set: SetDefinition) => {
    if (set.expandable) {
      const source = set.id === 'glass' ? 'glass' : 'ui';
      onSetChange(set.id === 'ui' ? 'all' : 'glass', source);
    } else {
      onSetChange(set.id);
      onClose?.();
    }
  };

  const isSetSelected = (set: SetDefinition) => {
    if (set.id === 'ui') {
      return !glassRoute && (activeSet === 'ui' || activeSet === 'all' || uiCategories.includes(activeSet));
    }
    if (set.id === 'glass') {
      return glassRoute || activeSet === 'glass' || (glassRoute && uiCategories.includes(activeSet));
    }
    return activeSet === set.id;
  };

  const handleSizeSelect = (item: SizeOptionItem) => {
    onSizeChange(item.id);
  };

  const handleDesktopSidebarScroll = (e: React.UIEvent<HTMLDivElement>) => {
    try {
      sessionStorage.setItem(SIDEBAR_SCROLL_KEY, String(e.currentTarget.scrollTop));
    } catch {}
  };

  // Reusable subcomponents for scrollable sets and fixed tools
  const renderSetsList = () => (
    <div className="flex flex-col">
      <div className="flex flex-col gap-1">
        {SETS.map((set) => {
          const isExpanded = Boolean(expandedSets[set.id]);
          const isSelected = isSetSelected(set);

          return (
            <div key={set.id} className="flex flex-col">
              <div className={`sidebar-set-btn ${isSelected ? 'active' : ''}`}>
                {/* Expand / Collapse Icon or Spacer */}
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
                  onClick={() => handleSetClick(set)}
                  className="flex-1 min-w-0 self-stretch flex items-center text-left text-[13px] leading-tight truncate bg-transparent border-0 p-0 text-inherit font-inherit cursor-pointer"
                >
                  <span className="truncate">{set.label}</span>
                </button>
              </div>

              {/* Subcategories (Indented Accordion Content - Accent text only, NO background card) */}
              {set.expandable && isExpanded && (
                <div className="flex flex-col gap-0.5 pl-7 pr-1 pt-1 pb-1.5 transition-all">
                  {set.id === 'ui' || set.id === 'glass' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (set.id === 'glass') {
                            onSetChange('glass', 'glass');
                          } else {
                            onSetChange('all', 'ui');
                          }
                          onClose?.();
                        }}
                        className={`sidebar-subcat-btn ${
                          (set.id === 'glass'
                            ? glassRoute && activeSet === 'glass'
                            : !glassRoute && (activeSet === 'all' || activeSet === 'ui'))
                            ? 'active'
                            : ''
                        }`}
                      >
                        All Categories
                      </button>
                      {uiCategories.map((cat) => {
                        const isCatActive = set.id === 'glass'
                          ? glassRoute && activeSet === cat
                          : !glassRoute && activeSet === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              onSetChange(cat, set.id === 'glass' ? 'glass' : 'ui');
                              onClose?.();
                            }}
                            className={`sidebar-subcat-btn ${isCatActive ? 'active' : ''}`}
                          >
                            {formatCategoryName(cat)}
                          </button>
                        );
                      })}
                    </>
                  ) : set.categories && set.categories.length > 0 ? (
                    set.categories.map((cat) => {
                      const catId = cat.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                      const isCatActive = activeSet === catId;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            onSetChange(catId);
                            onClose?.();
                          }}
                          className={`sidebar-subcat-btn ${isCatActive ? 'active' : ''}`}
                        >
                          {cat}
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-2.5 py-1 text-[12px] text-[#767676] italic">
                      No subcategories
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const isGlassActive = glassRoute || activeSet === 'glass';
  const isCustomSet =
    activeSet === 'flags' ||
    activeSet === 'social-media' ||
    activeSet === 'file-icons' ||
    isGlassActive;

  const renderTools = () => (
    <div className="flex flex-col">
      <div className="sidebar-tools-divider" />

      {/* ─── Style Tool Section (Hidden for Flags & Brands) ─── */}
      {!isCustomSet && (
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
                  {/* Left checkmark or spacer */}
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
                    {item.isBeta && (
                      <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-[var(--pro-tint-bg)] text-[var(--pro-tint-ink)] leading-none select-none">
                        Beta
                      </span>
                    )}
                  </span>

                  {/* Right Indicator Icon */}
                  <span className="ml-auto flex items-center justify-center shrink-0">
                    {item.iconType === 'circle' && (
                      <span className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0" />
                    )}
                    {item.iconType === 'fill' && (
                      <span className="w-3.5 h-3.5 rounded-full bg-white/60 shrink-0" />
                    )}
                    {item.iconType === 'duotone' && (
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                        className="shrink-0 text-white/60"
                      >
                        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M7 1.5A5.5 5.5 0 0 1 7 12.5V1.5Z" fill="currentColor" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── Color Tool Section (Single Button with react-colorful Picker on Glass Page) ─── */}
      {isGlassActive && (
        <div className="flex flex-col mb-3 relative">
          <div className="sidebar-tool-card">
            <button
              type="button"
              onClick={() => setIsColorPickerOpen((prev) => !prev)}
              className="sidebar-tool-btn flex items-center justify-between cursor-pointer group"
            >
              <span className="text-[13px] leading-none select-none text-[#ededed] group-hover:text-white transition-colors">
                Color
              </span>

              {/* Right Accent Color Swatch */}
              <span className="flex items-center gap-1.5 shrink-0">
                <span
                  className="w-4 h-4 rounded-full shrink-0 border border-white/20 shadow-sm transition-transform group-hover:scale-110"
                  style={{ backgroundColor: activeColor || '#9B8AFB' }}
                />
              </span>
            </button>
          </div>

          {/* react-colorful Popover */}
          {isColorPickerOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsColorPickerOpen(false)}
              />
              <div
                className="absolute left-0 right-0 bottom-full mb-2 z-50 bg-[#1e1e1e] border border-white/10 rounded-2xl p-3 shadow-2xl flex flex-col gap-2.5"
                style={{ boxShadow: '0 12px 40px rgba(0,0,0,0.6), 0 0 1px rgba(255,255,255,0.1)' }}
              >
                <div className="flex justify-center w-full [&_.react-colorful]:w-full [&_.react-colorful]:h-[150px]">
                  <HexColorPicker
                    color={activeColor || '#9B8AFB'}
                    onChange={(newColor) => onColorChange?.(newColor)}
                  />
                </div>
                <div className="flex gap-1.5 items-center">
                  <span className="text-[10px] text-white/40 font-mono">HEX</span>
                  <input
                    type="text"
                    value={hexInput}
                    aria-label="Hex color"
                    onChange={(e) => {
                      const raw = e.target.value;
                      const cleaned = raw.replace(/[^#0-9a-fA-F]/g, '');
                      const withHash = cleaned.startsWith('#') ? cleaned : `#${cleaned}`;
                      const clamped = withHash.slice(0, 7);
                      setHexInput(clamped);
                      if (/^#[0-9a-fA-F]{6}$/.test(clamped)) {
                        onColorChange?.(clamped.toUpperCase());
                      }
                    }}
                    onBlur={() => {
                      if (/^#[0-9a-fA-F]{6}$/.test(hexInput)) {
                        const upper = hexInput.toUpperCase();
                        setHexInput(upper);
                        onColorChange?.(upper);
                      } else if (/^#[0-9a-fA-F]{3}$/.test(hexInput)) {
                        const [, r, g, b] = hexInput;
                        const expanded = `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
                        setHexInput(expanded);
                        onColorChange?.(expanded);
                      } else {
                        setHexInput(activeColor || '#9B8AFB');
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                      }
                    }}
                    className="w-full bg-[#121212] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white text-center focus:outline-none focus:border-[#9B8AFB]/60 uppercase"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ─── Size Tool Section ─── */}
      <div className="flex flex-col">
        <div className="sidebar-tool-card">
          {sizeOptions.map((item) => {
            const isChecked = resolvedSizeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSizeSelect(item)}
                className={`sidebar-tool-btn ${isChecked ? 'active' : ''}`}
              >
                {/* Left checkmark or spacer */}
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
      {/* Desktop Sidebar: Split into Upper Scrollable Sets & Pinned Bottom Tools */}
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

      {/* Mobile Drawer Backdrop */}
      {isOpen && <div onClick={onClose} className="reicon-sidebar-backdrop" aria-hidden />}

      {/* Mobile Drawer */}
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
