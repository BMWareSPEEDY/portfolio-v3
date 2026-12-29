import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { blogPostsData, profileInfo } from './data/portfolioData.js';
import CornerMenu from './components/CornerMenu.jsx';
import ArticleReaderModal from './components/ArticleReaderModal.jsx';
import HomePage from './pages/HomePage.jsx';
import GaragePage from './pages/GaragePage.jsx';
import TrophyRoomPage from './pages/TrophyRoomPage.jsx';
import PitWallPage from './pages/PitWallPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import './pages/pages.css';

const VALID_ROUTES = new Set(['/', '/garage', '/trophies', '/pit-wall', '/about']);

const ROUTE_TITLES = {
  '/': 'Ayansh Paliwal — Portfolio',
  '/garage': 'Garage (32) — Ayansh Paliwal',
  '/trophies': '3D Trophy Room — Ayansh Paliwal',
  '/pit-wall': 'Pit Wall (14) — Ayansh Paliwal',
  '/about': 'Driver Profile & Lights Out — Ayansh Paliwal'
};

function normalizeRoute(raw) {
  if (!raw) return '/';
  let cleaned = String(raw).trim();
  if (cleaned.startsWith('#')) cleaned = cleaned.slice(1);
  if (!cleaned.startsWith('/')) cleaned = `/${cleaned}`;
  if (cleaned.length > 1 && cleaned.endsWith('/')) cleaned = cleaned.slice(0, -1);
  return VALID_ROUTES.has(cleaned) ? cleaned : '/';
}

function readCurrentRoute() {
  if (typeof window === 'undefined') return '/';
  if (window.location.hash && window.location.hash !== '#') {
    return normalizeRoute(window.location.hash);
  }
  if (window.location.pathname && window.location.pathname !== '/') {
    return normalizeRoute(window.location.pathname);
  }
  return '/';
}

export default function App() {
  const [route, setRoute] = useState(() => readCurrentRoute());
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    const sync = () => setRoute(readCurrentRoute());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[route] || 'Ayansh Paliwal — Portfolio';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [route]);

  const navigate = useCallback((nextPath) => {
    const target = normalizeRoute(nextPath);
    setMenuOpen(false);
    setModalItem(null);

    const nextHash = `#${target}`;
    if (window.location.pathname !== '/' && window.location.protocol.startsWith('http')) {
      window.history.pushState({}, '', `/${nextHash}`);
    } else if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const openBlog = useCallback((blogId) => {
    const post = blogPostsData?.[blogId];
    if (!post) return;
    setModalItem({ type: 'blog', post });
  }, []);

  const openProject = useCallback((project) => {
    if (!project) return;
    setModalItem({ type: 'project', project });
  }, []);

  const closeModal = useCallback(() => {
    setModalItem(null);
  }, []);

  const email = profileInfo?.email || 'ayanshpaliwal2012@gmail.com';
  const github = profileInfo?.github || 'https://github.com/BMWareSPEEDY';

  const renderPage = () => {
    switch (route) {
      case '/garage':
        return <GaragePage onOpenProject={openProject} />;
      case '/trophies':
        return <TrophyRoomPage onOpenBlog={openBlog} modalOpen={Boolean(modalItem)} />;
      case '/pit-wall':
        return <PitWallPage onOpenBlog={openBlog} />;
      case '/about':
        return <AboutPage />;
      case '/':
      default:
        return (
          <HomePage
            onNavigate={navigate}
            onOpenBlog={openBlog}
            onOpenProject={openProject}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-root">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <CornerMenu
          isOpen={menuOpen}
          setIsOpen={setMenuOpen}
          currentPath={route}
          onNavigate={navigate}
        />

        <main id="main-content" className="app-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="site-footer">
          <div className="grid-12 footer-inner">
            <div className="col-5 start-1 footer-identity">
              <p className="footer-name">Ayansh Paliwal · Bengaluru</p>
              <p className="footer-sub">
                Autonomous robotics, local-first AI tools, and systems built from scratch.
              </p>
            </div>

            <nav className="col-4 start-6 footer-nav" aria-label="Footer navigation">
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
              >
                Home
              </a>
              <a
                href="#/garage"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/garage');
                }}
              >
                Garage
              </a>
              <a
                href="#/trophies"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/trophies');
                }}
              >
                3D Trophy Room
              </a>
              <a
                href="#/pit-wall"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/pit-wall');
                }}
              >
                Pit Wall
              </a>
              <a
                href="#/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/about');
                }}
              >
                About
              </a>
            </nav>

            <div className="col-3 start-10 footer-links">
              <a href={`mailto:${email}`} className="footer-ext-link">
                <span>{email}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-ext-link"
              >
                <span>GitHub</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </footer>

        <ArticleReaderModal item={modalItem} onClose={closeModal} />
      </div>
    </MotionConfig>
  );
}
