import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', index: '01', label: 'Home', meta: 'Overview' },
  { path: '/garage', index: '02', label: 'Garage', count: '32' },
  { path: '/trophies', index: '03', label: '3D Trophy Room', count: '20' },
  { path: '/pit-wall', index: '04', label: 'Pit Wall', count: '14' },
  { path: '/about', index: '05', label: 'About & Lights Out', meta: 'Driver Profile' }
];

export default function CornerMenu({ isOpen, setIsOpen, currentPath, onNavigate }) {
  const toggleBtnRef = useRef(null);
  const firstLinkRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const focusTimer = window.setTimeout(() => {
        firstLinkRef.current?.focus();
      }, 60);

      const onKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          setIsOpen(false);
        }
      };
      document.addEventListener('keydown', onKeyDown);

      return () => {
        window.clearTimeout(focusTimer);
        document.body.style.overflow = prevOverflow;
        document.removeEventListener('keydown', onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      toggleBtnRef.current?.focus();
    }
    return undefined;
  }, [isOpen, setIsOpen]);

  const handleNavClick = (e, path) => {
    e.preventDefault();
    setIsOpen(false);
    onNavigate(path);
  };

  return (
    <>
      <header className="corner-bar">
        <a
          href="#/"
          className="corner-wordmark"
          onClick={(e) => handleNavClick(e, '/')}
          aria-current={currentPath === '/' ? 'page' : undefined}
        >
          Ayansh Paliwal
        </a>

        <button
          ref={toggleBtnRef}
          type="button"
          className={`corner-menu-btn${isOpen ? ' is-open' : ''}`}
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="editorial-nav-overlay"
        >
          <span className="corner-line corner-line-top" aria-hidden="true" />
          <span className="corner-line corner-line-bottom" aria-hidden="true" />
        </button>
      </header>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="editorial-nav-overlay"
            className="nav-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
          >
            <motion.nav
              className="nav-overlay-inner grid-12"
              aria-label="Primary navigation"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="col-10 start-1 nav-overlay-list-wrap">
                <p className="eyebrow nav-overlay-kicker">Index · Ayansh Paliwal</p>
                <ul className="nav-overlay-list">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = currentPath === item.path;
                    return (
                      <li key={item.path} className="nav-overlay-item">
                        <a
                          ref={idx === 0 ? firstLinkRef : undefined}
                          href={`#${item.path}`}
                          className={`nav-overlay-link${isActive ? ' is-active' : ''}`}
                          aria-current={isActive ? 'page' : undefined}
                          onClick={(e) => handleNavClick(e, item.path)}
                        >
                          <span className="nav-overlay-num">{item.index}</span>
                          <span className="nav-overlay-label">{item.label}</span>
                          <span className="nav-overlay-meta">
                            {item.count ? `(${item.count})` : item.meta}
                          </span>
                          <ArrowRight className="nav-overlay-arrow" size={22} aria-hidden="true" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="col-12 start-1 nav-overlay-footer">
                <span className="mono-meta">TISB · Bengaluru, India</span>
                <div className="nav-overlay-ext">
                  <a
                    href="https://github.com/BMWareSPEEDY"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <a href="mailto:ayanshpaliwal2012@gmail.com" className="editorial-link">
                    <span>ayanshpaliwal2012@gmail.com</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
