import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { sanitizeHTML } from '../utils/sanitize.js';

function normalizeBodyHtml(rawHtml) {
  if (!rawHtml) return '';
  // Ensure relative assets/... paths resolve from site root on any route
  return rawHtml
    .replace(/(src|href)=(["'])assets\//gi, '$1=$2/assets/')
    .replace(/<img(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
}

export default function ArticleReaderModal({ item, onClose }) {
  const scrollRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);
  const [progress, setProgress] = useState(0);

  const sanitizedBody = useMemo(() => {
    if (!item || item.type !== 'blog') return '';
    return sanitizeHTML(normalizeBodyHtml(item.post?.body || ''));
  }, [item]);

  useEffect(() => {
    if (!item) return undefined;

    previousFocusRef.current = document.activeElement;
    setProgress(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [item, onClose]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setProgress(0);
      return;
    }
    setProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="reader-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reader-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] } }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.article
            className="reader-sheet"
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] }
            }}
            exit={{
              opacity: 0,
              y: 12,
              scale: 0.99,
              transition: { duration: 0.16, ease: [0.7, 0, 0.84, 0] }
            }}
          >
            <div className="reader-progress-track" aria-hidden="true">
              <div
                className="reader-progress-fill"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>

            <div className="reader-topbar">
              <span className="eyebrow">
                {item.type === 'blog' ? 'Pit Wall · Field Note' : `Garage · ${item.project.status}`}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="reader-close-btn"
                onClick={onClose}
                aria-label="Close reader"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div ref={scrollRef} className="reader-scroll" onScroll={handleScroll}>
              {item.type === 'blog' ? (
                <div className="reader-content">
                  <header className="reader-header">
                    <h2 id="reader-modal-title" className="reader-title">
                      {item.post.title}
                    </h2>
                    <p className="reader-meta">{item.post.meta}</p>
                  </header>
                  <div
                    className="reader-body article-prose"
                    dangerouslySetInnerHTML={{ __html: sanitizedBody }}
                  />
                </div>
              ) : (
                <div className="reader-content">
                  <header className="reader-header">
                    <h2 id="reader-modal-title" className="reader-title">
                      {item.project.title}
                    </h2>
                    <p className="reader-meta">
                      <span>{item.project.status}</span>
                      {item.project.tags?.length > 0 && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{item.project.tags.join(' / ')}</span>
                        </>
                      )}
                    </p>
                  </header>

                  <div className="reader-body article-prose">
                    <p>{item.project.description}</p>

                    {item.project.tags?.length > 0 && (
                      <div className="reader-spec-row">
                        <span className="eyebrow">Stack &amp; Hardware</span>
                        <p className="mono-meta">{item.project.tags.join(' · ')}</p>
                      </div>
                    )}

                    {item.project.github && (
                      <div className="popup-resources">
                        <a
                          href={item.project.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="popup-btn"
                        >
                          <span>View Repository on GitHub</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
