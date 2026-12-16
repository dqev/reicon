import { useState, useEffect, useRef, forwardRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import MobileMenu from './MobileMenu';

interface HeaderProps {
  className?: string;
}

const CACHE_KEY = 'reicon:gh-stars';
const CACHE_TTL = 6 * 60 * 60 * 1000; // 6h - avoid refetching the full repo payload on every navigation
const CHRISTMAS_SALE_END = Date.UTC(2027, 0, 1, 0, 0, 0);

function getCachedStars(): number | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { value, at } = JSON.parse(raw) as { value: number; at: number };
    if (typeof value !== 'number' || Date.now() - at > CACHE_TTL) return null;
    return value;
  } catch {
    return null;
  }
}

function formatStars(stars: number): string {
  return stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : `${stars}`;
}

const Header = forwardRef<HTMLElement, HeaderProps>(function Header({ className = '' }, ref) {
  const { pathname } = useLocation();
  const [stars, setStars] = useState<number | null>(() => getCachedStars());
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const stickyContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stickyContainerRef.current;
    if (!el) return;

    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        document.documentElement.style.setProperty('--site-header-height', `${h}px`);
      }
    };

    syncHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncHeight);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncHeight);
    return () => window.removeEventListener('resize', syncHeight);
  }, []);

  useEffect(() => {
    // GitHub REST has no ?fields= filter, so we still hit the same endpoint
    // but extract ONLY stargazers_count and discard the rest, then cache it.
    // Revalidate in background so the header paints instantly ("-" or cached value).
    let cancelled = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const run = () => {
      fetch('https://api.github.com/repos/dqev/reicon', {
        signal: controller.signal,
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (cancelled || !data || typeof data.stargazers_count !== 'number') return;
          setStars(data.stargazers_count);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ value: data.stargazers_count, at: Date.now() }));
          } catch {
            /* storage unavailable - ignore */
          }
        })
        .catch(() => {
          /* keep cached value or "-" - no fake default */
        })
        .finally(() => clearTimeout(timeout));
    };

    // Don't block first paint: fetch after idle (or immediately if cache is stale/missing)
    if ('requestIdleCallback' in window) {
      const id = (window as Window & { requestIdleCallback: (cb: () => void) => number }).requestIdleCallback(run);
      return () => {
        cancelled = true;
        clearTimeout(timeout);
        (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
        controller.abort();
      };
    }
    run();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const isChristmasSale = Date.now() < CHRISTMAS_SALE_END;

  return (
    <div ref={stickyContainerRef} className="site-header-sticky">
      <a className="top-promo-banner" href="https://pro.reicon.dev/pricing">
        {isChristmasSale && (
          <svg className="top-promo-flake" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <g fill="currentColor">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12.0001 1.25C12.4143 1.25 12.7501 1.58579 12.7501 2V4.18934L14.4697 2.46967C14.7626 2.17678 15.2375 2.17678 15.5304 2.46967C15.8233 2.76256 15.8233 3.23744 15.5304 3.53033L12.7501 6.31066V10.701L16.5521 8.50588L17.5698 4.70788C17.677 4.30778 18.0882 4.07034 18.4883 4.17755C18.8884 4.28475 19.1259 4.69601 19.0187 5.09611L18.3892 7.44522L20.2852 6.35055C20.644 6.14344 21.1026 6.26635 21.3098 6.62507C21.5169 6.98379 21.394 7.44248 21.0352 7.64959L19.1392 8.74426L21.4883 9.3737C21.8884 9.48091 22.1259 9.89216 22.0187 10.2923C21.9114 10.6924 21.5002 10.9298 21.1001 10.8226L17.3021 9.80492L13.5001 12L17.3023 14.1952L21.1003 13.1775C21.5004 13.0703 21.9116 13.3078 22.0189 13.7079C22.1261 14.108 21.8886 14.5192 21.4885 14.6264L19.1394 15.2559L21.0354 16.3505C21.3942 16.5577 21.5171 17.0163 21.31 17.3751C21.1028 17.7338 20.6442 17.8567 20.2854 17.6496L18.3894 16.5549L19.0189 18.904C19.1261 19.3041 18.8886 19.7154 18.4885 19.8226C18.0884 19.9298 17.6772 19.6924 17.57 19.2923L16.5523 15.4943L12.7501 13.299V17.6893L15.5304 20.4697C15.8233 20.7626 15.8233 21.2374 15.5304 21.5303C15.2375 21.8232 14.7626 21.8232 14.4697 21.5303L12.7501 19.8107V22C12.7501 22.4142 12.4143 22.75 12.0001 22.75C11.5859 22.75 11.2501 22.4142 11.2501 22V19.8107L9.53041 21.5303C9.23752 21.8232 8.76264 21.8232 8.46975 21.5303C8.17686 21.2374 8.17686 20.7626 8.46975 20.4697L11.2501 17.6893V13.299L7.44787 15.4943L6.4302 19.2923C6.32299 19.6924 5.91174 19.9298 5.51164 19.8226C5.11154 19.7154 4.8741 19.3041 4.98131 18.904L5.61075 16.5549L3.71473 17.6496C3.35601 17.8567 2.89731 17.7338 2.69021 17.3751C2.4831 17.0163 2.60601 16.5577 2.96473 16.3505L4.86075 15.2559L2.51164 14.6264C2.11154 14.5192 1.8741 14.108 1.98131 13.7079C2.08851 13.3078 2.49977 13.0703 2.89987 13.1775L6.69787 14.1952L10.5001 12L6.69806 9.80492L2.90006 10.8226C2.49996 10.9298 2.08871 10.6924 1.9815 10.2923C1.8743 9.89216 2.11173 9.48091 2.51183 9.3737L4.86095 8.74426L2.96492 7.64959C2.6062 7.44248 2.4833 6.98379 2.6904 6.62507C2.89751 6.26635 3.3562 6.14344 3.71492 6.35055L5.61095 7.44522L4.9815 5.09611C4.8743 4.69601 5.11173 4.28475 5.51183 4.17755C5.91193 4.07034 6.32319 4.30778 6.43039 4.70788L7.44806 8.50588L11.2501 10.701V6.31066L8.46975 3.53033C8.17686 3.23744 8.17686 2.76256 8.46975 2.46967C8.76264 2.17678 9.23752 2.17678 9.53041 2.46967L11.2501 4.18934V2C11.2501 1.58579 11.5859 1.25 12.0001 1.25Z"
              />
            </g>
          </svg>
        )}
        <span>{isChristmasSale ? 'Christmas Sale · $19 Lifetime Pro' : 'Pro Lifetime · $29 once'}</span>
        <span aria-hidden="true">→</span>
      </a>

      <header ref={ref} className={`site-nav ${className}`}>
        <div className="site-nav-inner max-w-[1240px] mx-auto px-5 md:px-10">
          <div className="site-nav-left">
            {/* Brand Logo & Mascot Mark */}
            <Link to="/" className="brand">
              <span className="brand-mark">
                <img src="/favicon/favicon.svg" alt="Reicon logo" width="16" height="16" />
              </span>
              <span className="brand-word">
                <span className="brand-word-strong">Reicon</span>
                <span className="brand-word-dim">.dev</span>
              </span>
            </Link>

            {/* Desktop Nav Pills */}
            <nav className="site-nav-menu">
              <Link to="/icons" className={`nav-pill ${pathname === '/icons' ? 'nav-pill--active' : ''}`}>Icons</Link>
              <Link to="/docs" className={`nav-pill ${pathname.startsWith('/docs') ? 'nav-pill--active' : ''}`}>Docs</Link>
              <Link to="/packages" className={`nav-pill ${pathname === '/packages' ? 'nav-pill--active' : ''}`}>Packages</Link>
              <Link to="/blog" className={`nav-pill ${pathname.startsWith('/blog') ? 'nav-pill--active' : ''}`}>Blog</Link>
            </nav>
          </div>

          <div className="site-nav-right">
            {/* Desktop Sponsor Button */}
            <Link to="/sponsor" className="sponsor-btn-desktop hidden md:inline-flex">
              Sponsor
            </Link>

            {/* GitHub Stars Count Pill */}
            <a className="icon-btn-pill" id="gh-stars-btn" href="https://github.com/dqev/reicon" target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              <span>{stars !== null ? formatStars(stars) : '-'}</span>
            </a>

            {/* 3-Dots Dropdown */}
            <div className="pm-anchor hidden sm:inline-flex" id="more-anchor" ref={moreRef}>
              <button
                type="button"
                className="icon-btn"
                id="more-btn"
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={(e) => {
                  e.stopPropagation();
                  setMoreOpen(!moreOpen);
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.66667 8C6.66667 7.26362 7.26362 6.66667 8 6.66667C8.73638 6.66667 9.33333 7.26362 9.33333 8C9.33333 8.73638 8.73638 9.33333 8 9.33333C7.26362 9.33333 6.66667 8.73638 6.66667 8Z" fill="currentColor" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.66667 3.33333C6.66667 2.59695 7.26362 2 8 2C8.73638 2 9.33333 2.59695 9.33333 3.33333C9.33333 4.06971 8.73638 4.66667 8 4.66667C7.26362 4.66667 6.66667 4.06971 6.66667 3.33333Z" fill="currentColor" />
                  <path fillRule="evenodd" clipRule="evenodd" d="M6.66667 12.6667C6.66667 11.9303 7.26362 11.3333 8 11.3333C8.73638 11.3333 9.33333 11.9303 9.33333 12.6667C9.33333 13.403 8.73638 14 8 14C7.26362 14 6.66667 13.403 6.66667 12.6667Z" fill="currentColor" />
                </svg>
              </button>

              <div className={`tl-menu t-dropdown ${moreOpen ? 'is-open' : ''}`} id="more-menu" role="menu">
                <Link className="tl-menu-item" to="/faq" role="menuitem" onClick={() => setMoreOpen(false)}>
                  <span>FAQ</span>
                </Link>
                <Link className="tl-menu-item" to="/terms" role="menuitem" onClick={() => setMoreOpen(false)}>
                  <span>Terms of Service</span>
                </Link>
                <Link className="tl-menu-item" to="/privacy" role="menuitem" onClick={() => setMoreOpen(false)}>
                  <span>Privacy Policy</span>
                </Link>
                <Link className="tl-menu-item" to="/license" role="menuitem" onClick={() => setMoreOpen(false)}>
                  <span>License</span>
                </Link>
                <Link className="tl-menu-item" to="/sponsor" role="menuitem" onClick={() => setMoreOpen(false)}>
                  <span>Sponsor</span>
                </Link>
              </div>
            </div>

            <MobileMenu stars={stars} />
          </div>
        </div>
      </header>
    </div>
  );
});

export default Header;

