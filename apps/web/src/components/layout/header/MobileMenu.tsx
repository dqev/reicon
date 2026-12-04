import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';

interface MobileMenuProps {
  stars?: number | null;
}

type MenuPhase = 'closed' | 'entering' | 'open' | 'closing';

export default function MobileMenu({ stars }: MobileMenuProps) {
  const { pathname } = useLocation();
  const [phase, setPhase] = useState<MenuPhase>('closed');
  const closeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const isMounted = phase !== 'closed';
  const isVisible = phase === 'open';

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearTimers();
    setPhase('entering');
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setPhase('open');
      });
    });
  }, [clearTimers]);

  const closeMenu = useCallback(() => {
    clearTimers();
    setPhase((prev) => {
      if (prev === 'closed' || prev === 'closing') return prev;
      closeTimerRef.current = window.setTimeout(() => {
        setPhase('closed');
      }, 240);
      return 'closing';
    });
  }, [clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Close cleanly on route change
  useEffect(() => {
    if (phase !== 'closed') {
      closeMenu();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Lock body scroll & block background touch/wheel without altering html overflow or sticky header layout
  useEffect(() => {
    if (!isMounted) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      const menu = document.getElementById('mobile-menu');
      if (menu && menu.contains(target) && menu.scrollHeight > menu.clientHeight) {
        return;
      }
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      const menu = document.getElementById('mobile-menu');
      if (menu && menu.contains(target) && menu.scrollHeight > menu.clientHeight) {
        return;
      }
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu();
        return;
      }
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        const menu = document.getElementById('mobile-menu');
        if (!menu || !menu.contains(target) || menu.scrollHeight <= menu.clientHeight) {
          e.preventDefault();
        }
      }
    };

    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMounted, closeMenu]);

  useEffect(() => {
    function handleResize() {
      if (window.innerWidth > 639) {
        clearTimers();
        setPhase('closed');
      }
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [clearTimers]);

  return (
    <>
      <button
        type="button"
        className="icon-btn nav-burger"
        id="nav-burger"
        aria-label={isVisible ? 'Close menu' : 'Open menu'}
        aria-expanded={isVisible}
        aria-controls="mobile-menu"
        onClick={() => (isVisible || phase === 'entering' ? closeMenu() : openMenu())}
      >
        <span className="nav-burger-box" aria-hidden="true">
          <span className="nav-burger-line nav-burger-line--top"></span>
          <span className="nav-burger-line nav-burger-line--bottom"></span>
        </span>
      </button>

      {isMounted &&
        createPortal(
          <div
            className={`mobile-menu-overlay ${phase === 'open' ? 'is-open' : phase === 'closing' ? 'is-closing' : ''}`}
            id="mobile-menu-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="mobile-menu-head">
              <Link to="/" className="brand" onClick={closeMenu}>
                <span className="brand-mark">
                  <img src="/favicon/favicon.svg" alt="Reicon logo" width="16" height="16" />
                </span>
                <span className="brand-word">
                  <span className="brand-word-strong">Reicon</span>
                  <span className="brand-word-dim">.dev</span>
                </span>
              </Link>

              <button
                type="button"
                className="icon-btn nav-burger"
                aria-label="Close menu"
                aria-expanded="true"
                onClick={closeMenu}
              >
                <span className="nav-burger-box" aria-hidden="true">
                  <span className="nav-burger-line nav-burger-line--top"></span>
                  <span className="nav-burger-line nav-burger-line--bottom"></span>
                </span>
              </button>
            </div>

            <nav className="mobile-menu" id="mobile-menu" aria-label="Mobile">
              <ul className="mobile-menu-list">
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--1" to="/icons" onClick={closeMenu}>
                    Icons
                  </Link>
                </li>
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--2" to="/docs" onClick={closeMenu}>
                    Docs
                  </Link>
                </li>
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--3" to="/packages" onClick={closeMenu}>
                    Packages
                  </Link>
                </li>
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--4" to="/blog" onClick={closeMenu}>
                    Blog
                  </Link>
                </li>
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--5" to="/notice" onClick={closeMenu}>
                    Notice
                  </Link>
                </li>
                <li>
                  <Link className="mobile-menu-link mobile-menu-link--5" to="/sponsor" onClick={closeMenu}>
                    Sponsor
                  </Link>
                </li>
                <li>
                  <a
                    className="mobile-menu-link mobile-menu-link--6 mobile-menu-link--pro"
                    href="https://github.com/dqev/reicon"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeMenu}
                  >
                    GitHub ({stars ? (stars >= 1000 ? `${(stars / 1000).toFixed(1)}k` : stars) : '-'}★)
                  </a>
                </li>
              </ul>
              <Link className="mobile-menu-cta" id="mobile-browse" to="/icons" onClick={closeMenu}>
                Browse Icons
              </Link>
            </nav>
          </div>,
          document.body
        )}
    </>
  );
}

