import { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronExpandY, Compass, Code, Settings, Palette, HelpCircle, Search3 } from 'reicon-react';
import { FrameworkIcon } from '../framework/icons';
import { FRAMEWORKS, NAV_ITEMS, Framework } from '../framework/constants';

interface NavItem { id: string; label: string }

interface Props {
    framework: Framework;
    fwParam?: string;
    frameworkSectionId: string;
    frameworkLabel: string;
    dropdownOpen: boolean;
    setDropdownOpen: (v: boolean) => void;
    dropdownRef: React.RefObject<HTMLDivElement | null>;
    introItems: NavItem[];
    activeSection: string;
    onNavClick: (id: string) => void;
    onFrameworkSwitch: (fw: Framework) => void;
}

export default function DocsLeftSidebar({
    framework, fwParam, frameworkSectionId, frameworkLabel,
    dropdownOpen, setDropdownOpen, dropdownRef,
    introItems, activeSection, onNavClick, onFrameworkSwitch,
}: Props) {
    const [fwQuery, setFwQuery] = useState('');
    const searchInputRef = useRef<HTMLInputElement | null>(null);
    const selectedFw = FRAMEWORKS.find((f) => f.id === framework)!;

    const filteredFrameworks = useMemo(() => {
        const q = fwQuery.trim().toLowerCase();
        if (!q) return FRAMEWORKS;
        return FRAMEWORKS.filter(
            (fw) => fw.label.toLowerCase().includes(q) || fw.id.toLowerCase().includes(q)
        );
    }, [fwQuery]);

    useEffect(() => {
        if (dropdownOpen) {
            const raf = requestAnimationFrame(() => searchInputRef.current?.focus());
            return () => cancelAnimationFrame(raf);
        }
        setFwQuery('');
    }, [dropdownOpen]);

    const handleSelectFramework = (fw: Framework) => {
        setFwQuery('');
        onFrameworkSwitch(fw);
    };

    const renderNavItem = (item: NavItem) => {
        const isActive = activeSection === item.id;
        return (
            <div
                key={item.id}
                onClick={() => onNavClick(item.id)}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
                <span className="sidebar-item-text">
                    {item.label}
                </span>
            </div>
        );
    };

    return (
        <aside id="docs-sidebar" className="hidden lg:block" data-lenis-prevent>
            {/* Getting Started */}
            <div className="reicon-sidebar-group">
                <div className="sidebar-section-header">
                    <div className="sidebar-icon-box">
                        <Compass size={13} aria-hidden="true" />
                    </div>
                    <span>Getting Started</span>
                </div>
                <div className="sidebar-items-container">
                    <div className="sidebar-section-line" />
                    {introItems.map(renderNavItem)}
                </div>
            </div>

            {/* Framework Dropdown */}
            <div className="reicon-sidebar-group">
                <div className="sidebar-section-header">
                    <div className="sidebar-icon-box">
                        <Code size={13} aria-hidden="true" />
                    </div>
                    <span>Framework</span>
                </div>
                <div className="sidebar-items-container">
                    <div className="sidebar-section-line" />
                    <div ref={dropdownRef} className="relative mb-2 pl-6 pr-1">
                        <button
                            type="button"
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                            aria-expanded={dropdownOpen}
                            aria-haspopup="listbox"
                            className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#1a1a1a] hover:bg-[#202020] card-inset transition-colors cursor-pointer"
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                {fwParam ? (
                                    <>
                                        <FrameworkIcon id={selectedFw.id} size={14} className="shrink-0" />
                                        <span className="text-[12px] text-white/85 font-medium truncate">{selectedFw.label}</span>
                                    </>
                                ) : (
                                    <>
                                        <Code size={14} className="text-white/40 shrink-0" aria-hidden="true" />
                                        <span className="text-[12px] text-white/40 font-medium">Select</span>
                                    </>
                                )}
                            </div>
                            <ChevronExpandY className="w-3.5 h-3.5 text-white/35 shrink-0" />
                        </button>

                        {dropdownOpen && (
                            <div className="absolute top-full left-6 right-1 mt-1.5 bg-[#1a1a1a] card-inset-elevated rounded-2xl overflow-hidden z-50 flex flex-col">
                                {/* Sticky Search */}
                                <div className="p-1.5 pb-1 border-b border-white/[0.06] shrink-0">
                                    <div className="relative">
                                        <Search3
                                            size={13}
                                            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none"
                                        />
                                        <input
                                            ref={searchInputRef}
                                            type="text"
                                            value={fwQuery}
                                            onChange={(e) => setFwQuery(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Escape') {
                                                    setDropdownOpen(false);
                                                } else if (e.key === 'Enter' && filteredFrameworks.length > 0) {
                                                    handleSelectFramework(filteredFrameworks[0].id);
                                                }
                                            }}
                                            placeholder="Search..."
                                            aria-label="Search frameworks"
                                            className="w-full rounded-lg bg-[#141414] pl-7 pr-6 py-1.5 text-[12px] text-white placeholder:text-white/35 outline-none focus:bg-[#121212] transition-colors"
                                        />
                                        {fwQuery && (
                                            <button
                                                type="button"
                                                onClick={() => setFwQuery('')}
                                                aria-label="Clear search"
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-white/35 hover:text-white/80 cursor-pointer"
                                            >
                                                <svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                                                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Scrollable List */}
                                <div role="listbox" className="p-1.5 max-h-[290px] overflow-y-auto flex flex-col gap-0.5">
                                    {filteredFrameworks.length === 0 ? (
                                        <p className="py-5 text-center text-[12px] text-white/40 m-0">
                                            No frameworks found
                                        </p>
                                    ) : (
                                        filteredFrameworks.map((fw) => (
                                            <button
                                                key={fw.id}
                                                type="button"
                                                role="option"
                                                aria-selected={framework === fw.id}
                                                onClick={() => handleSelectFramework(fw.id)}
                                                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[12px] transition-colors cursor-pointer ${
                                                    framework === fw.id
                                                        ? 'bg-white/[0.07] text-white'
                                                        : 'text-white/60 hover:bg-white/[0.04] hover:text-white/85'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <FrameworkIcon id={fw.id} size={14} className="shrink-0" />
                                                    <span className={`truncate ${framework === fw.id ? 'font-medium' : ''}`}>{fw.label}</span>
                                                </div>
                                                {framework === fw.id && (
                                                    <svg className="w-3.5 h-3.5 text-[#9B8AFB] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                )}
                                            </button>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {renderNavItem({ id: frameworkSectionId, label: frameworkLabel })}
                </div>
            </div>

            {/* Basics */}
            <div className="reicon-sidebar-group">
                <div className="sidebar-section-header">
                    <div className="sidebar-icon-box">
                        <Settings size={13} aria-hidden="true" />
                    </div>
                    <span>Basics</span>
                </div>
                <div className="sidebar-items-container">
                    <div className="sidebar-section-line" />
                    {NAV_ITEMS.basics.map(renderNavItem)}
                </div>
            </div>

            {/* Guides */}
            <div className="reicon-sidebar-group">
                <div className="sidebar-section-header">
                    <div className="sidebar-icon-box">
                        <Palette size={13} aria-hidden="true" />
                    </div>
                    <span>Guides</span>
                </div>
                <div className="sidebar-items-container">
                    <div className="sidebar-section-line" />
                    {NAV_ITEMS.guides.map(renderNavItem)}
                </div>
            </div>

            {/* Advanced */}
            <div className="reicon-sidebar-group">
                <div className="sidebar-section-header">
                    <div className="sidebar-icon-box">
                        <HelpCircle size={13} aria-hidden="true" />
                    </div>
                    <span>Advanced</span>
                </div>
                <div className="sidebar-items-container">
                    <div className="sidebar-section-line" />
                    {NAV_ITEMS.advanced.map(renderNavItem)}
                </div>
            </div>
        </aside>
    );
}
