import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronExpandY, Search3 } from 'reicon-react';
import { FrameworkIcon } from '../framework/icons';
import { FRAMEWORKS, Framework } from '../framework/constants';

interface PageSection { id: string; label: string }

interface Props {
    mobileNavRef: React.RefObject<HTMLDivElement | null>;
    mobileNavOpen: boolean;
    setMobileNavOpen: (v: boolean) => void;
    framework: Framework;
    fwParam?: string;
    activeSection: string;
    onThisPage: PageSection[];
    onNavClick: (id: string) => void;
    onFrameworkSwitch: (fw: Framework) => void;
}

export default function DocsMobileNav({
    mobileNavRef, mobileNavOpen, setMobileNavOpen,
    framework, fwParam, activeSection, onThisPage, onNavClick, onFrameworkSwitch,
}: Props) {
    const [pickerOpen, setPickerOpen] = useState(false);
    const [fwQuery, setFwQuery] = useState('');
    const pickerOpenRef = useRef(false);
    const scrollBodyRef = useRef<HTMLDivElement | null>(null);
    const prefersReducedMotion = useReducedMotion();

    pickerOpenRef.current = pickerOpen;

    const filteredFrameworks = useMemo(() => {
        const q = fwQuery.trim().toLowerCase();
        if (!q) return FRAMEWORKS;
        return FRAMEWORKS.filter(
            (fw) => fw.label.toLowerCase().includes(q) || fw.id.toLowerCase().includes(q)
        );
    }, [fwQuery]);

    useEffect(() => {
        if (!mobileNavOpen) {
            setPickerOpen(false);
            setFwQuery('');
            return;
        }

        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        const prevBodyOverscroll = document.body.style.overscrollBehavior;
        const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;

        document.documentElement.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overscrollBehavior = 'none';
        document.body.style.overscrollBehavior = 'none';

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (pickerOpenRef.current) {
                    setPickerOpen(false);
                } else {
                    setMobileNavOpen(false);
                }
            }
        };

        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.documentElement.style.overflow = prevHtmlOverflow;
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
            document.body.style.overscrollBehavior = prevBodyOverscroll;
        };
    }, [mobileNavOpen, setMobileNavOpen]);

    if (!fwParam) return null;

    const selectedFw = FRAMEWORKS.find((f) => f.id === framework) || FRAMEWORKS[0];

    return (
        <>
            {/* Progressive Bottom Scroll Blur & Fade */}
            <div
                aria-hidden="true"
                className="lg:hidden pointer-events-none fixed inset-x-0 bottom-0 z-30 h-28 backdrop-blur-[6px]"
                style={{
                    background:
                        'linear-gradient(to top, #121212 0%, rgba(18,18,18,0.72) 42%, transparent 100%)',
                    maskImage: 'linear-gradient(to top, #000 28%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to top, #000 28%, transparent 100%)',
                }}
            />

            {/* Compact Bottom-Left Floating Menu Button */}
            <div
                ref={mobileNavRef}
                className="lg:hidden fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-5 z-40"
            >
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setMobileNavOpen(true);
                    }}
                    aria-expanded={mobileNavOpen}
                    aria-label="Open docs menu"
                    className="h-10 inline-flex items-center gap-2 px-4 rounded-full bg-[#1a1a1a] hover:bg-[#202020] card-inset-elevated text-[13px] font-medium text-white transition-colors cursor-pointer select-none"
                >
                    <svg
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        height="16"
                        width="16"
                        aria-hidden="true"
                        className="shrink-0"
                    >
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M2.133 4.8c0-.295.24-.533.534-.533h10.666a.533.533 0 0 1 0 1.066H2.667a.533.533 0 0 1-.534-.533m0 3.2c0-.295.24-.533.534-.533H8a.533.533 0 0 1 0 1.066H2.667A.533.533 0 0 1 2.133 8m0 3.2c0-.295.24-.533.534-.533H11.2a.533.533 0 0 1 0 1.066H2.667a.533.533 0 0 1-.534-.533"
                            fill="currentColor"
                        />
                    </svg>
                    <span>Menu</span>
                </button>
            </div>

            {/* Slide-in Left Drawer — matches /icons mobile sidebar */}
            {typeof document !== 'undefined' &&
                createPortal(
                    <AnimatePresence>
                        {mobileNavOpen && (
                            <motion.div
                                key="docs-drawer-backdrop"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: prefersReducedMotion ? 0 : 0.16 }}
                                onClick={() => setMobileNavOpen(false)}
                                className="lg:hidden fixed inset-0 z-[200] bg-black/60"
                                role="presentation"
                            >
                                <motion.aside
                                    key="docs-drawer-panel"
                                    role="dialog"
                                    aria-modal="true"
                                    aria-label="Documentation menu"
                                    onMouseDown={(e) => e.stopPropagation()}
                                    onClick={(e) => e.stopPropagation()}
                                    initial={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                                    animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
                                    exit={prefersReducedMotion ? { opacity: 0 } : { x: '-100%' }}
                                    transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                                    className="fixed inset-y-0 left-0 w-[17.5rem] max-w-[84vw] bg-[#121212] border-r border-white/[0.05] px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col overflow-hidden"
                                    data-lenis-prevent
                                >
                                    {/* Scrollable Content */}
                                    <div
                                        ref={scrollBodyRef}
                                        className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col gap-5 pr-0.5"
                                    >
                                        {/* Framework Selector (inline expandable, never closes drawer) */}
                                        <div>
                                            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-white/35 px-1 mb-2 m-0">
                                                Framework
                                            </p>
                                            <button
                                                type="button"
                                                onMouseDown={(e) => e.stopPropagation()}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPickerOpen((v) => !v);
                                                }}
                                                aria-expanded={pickerOpen}
                                                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#1a1a1a] hover:bg-[#202020] card-inset transition-colors cursor-pointer"
                                            >
                                                <span className="flex items-center gap-2 min-w-0">
                                                    <FrameworkIcon id={selectedFw.id} size={15} className="shrink-0" />
                                                    <span className="text-[13px] font-medium text-white truncate">
                                                        {selectedFw.label}
                                                    </span>
                                                </span>
                                                <ChevronExpandY className="w-3.5 h-3.5 text-white/40 shrink-0" />
                                            </button>

                                            {pickerOpen && (
                                                <div
                                                    onMouseDown={(e) => e.stopPropagation()}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="mt-2 rounded-[16px] bg-[#1a1a1a] card-inset p-1.5 flex flex-col gap-1.5"
                                                >
                                                    <div className="relative">
                                                        <Search3
                                                            size={13}
                                                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={fwQuery}
                                                            onChange={(e) => setFwQuery(e.target.value)}
                                                            placeholder="Search..."
                                                            aria-label="Search frameworks"
                                                            className="w-full rounded-[10px] bg-[#121212] pl-7.5 pr-7 py-1.5 text-[12.5px] text-white placeholder:text-white/35 outline-none focus:bg-[#0e0e0e] transition-colors"
                                                        />
                                                        {fwQuery && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setFwQuery('')}
                                                                aria-label="Clear search"
                                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white cursor-pointer"
                                                            >
                                                                <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                                                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                                </svg>
                                                            </button>
                                                        )}
                                                    </div>

                                                    <div className="max-h-[220px] overflow-y-auto flex flex-col gap-0.5">
                                                        {filteredFrameworks.length === 0 ? (
                                                            <p className="py-4 text-center text-[12px] text-white/40 m-0">
                                                                No frameworks found
                                                            </p>
                                                        ) : (
                                                            filteredFrameworks.map((fw) => {
                                                                const isActive = framework === fw.id;
                                                                return (
                                                                    <button
                                                                        key={fw.id}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            onFrameworkSwitch(fw.id);
                                                                            setPickerOpen(false);
                                                                            setFwQuery('');
                                                                            setMobileNavOpen(false);
                                                                        }}
                                                                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[12.5px] text-left transition-colors cursor-pointer ${
                                                                            isActive
                                                                                ? 'bg-white/[0.07] text-white font-medium'
                                                                                : 'text-white/60 hover:bg-white/[0.04] hover:text-white/90'
                                                                        }`}
                                                                    >
                                                                        <span className="flex items-center gap-2 min-w-0">
                                                                            <FrameworkIcon id={fw.id} size={14} className="shrink-0" />
                                                                            <span className="truncate">{fw.label}</span>
                                                                        </span>
                                                                        {isActive && (
                                                                            <svg className="w-3.5 h-3.5 text-[#9B8AFB] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                                                <polyline points="20 6 9 17 4 12" />
                                                                            </svg>
                                                                        )}
                                                                    </button>
                                                                );
                                                            })
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Section Links */}
                                        <div>
                                            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-white/35 px-1 mb-1.5 m-0">
                                                On this page
                                            </p>
                                            <nav aria-label="On this page" className="flex flex-col">
                                                {onThisPage.map((item) => {
                                                    const isActive = activeSection === item.id;
                                                    return (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            onClick={() => {
                                                                onNavClick(item.id);
                                                                setMobileNavOpen(false);
                                                            }}
                                                            className={`w-full text-left px-2 py-2 rounded-lg text-[13.5px] transition-colors cursor-pointer ${
                                                                isActive
                                                                    ? 'text-[#9B8AFB] font-medium'
                                                                    : 'text-white/60 hover:text-white'
                                                            }`}
                                                        >
                                                            {item.label}
                                                        </button>
                                                    );
                                                })}
                                            </nav>
                                        </div>
                                    </div>
                                </motion.aside>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
        </>
    );
}
