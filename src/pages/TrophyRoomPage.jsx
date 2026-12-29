import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Box, List } from 'lucide-react';
import { achievementsData, blogPostsData } from '../data/portfolioData.js';
import TrophyRoomCanvas from '../components/TrophyRoomCanvas.jsx';
import OdometerNumber from '../components/OdometerNumber.jsx';

const LEDGER_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'software', label: 'Software & AI' },
  { id: 'science', label: 'Science' },
  { id: 'academic', label: 'Academics' },
  { id: 'sports', label: 'Sports' }
];

const CATEGORY_LABEL_MAP = {
  robotics: 'Robotics & Engineering',
  software: 'Software & Hackathons',
  science: 'Science & Innovation',
  academic: 'Academic Excellence',
  sports: 'Sports & Martial Arts'
};

function normalizeAssetUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  return `/${url}`;
}

export default function TrophyRoomPage({ onOpenBlog, modalOpen = false }) {
  const [viewMode, setViewMode] = useState('3d'); // '3d' | 'ledger'
  const [category, setCategory] = useState('all');

  const allAwards = useMemo(() => {
    const groups = ['robotics', 'software', 'science', 'academic', 'sports'];
    return groups.flatMap((key) =>
      (achievementsData[key] || []).map((item) => ({
        ...item,
        categoryKey: key,
        categoryLabel: CATEGORY_LABEL_MAP[key]
      }))
    );
  }, []);

  const counts = useMemo(() => {
    return {
      all: allAwards.length,
      robotics: (achievementsData.robotics || []).length,
      software: (achievementsData.software || []).length,
      science: (achievementsData.science || []).length,
      academic: (achievementsData.academic || []).length,
      sports: (achievementsData.sports || []).length
    };
  }, [allAwards.length]);

  const filteredAwards = useMemo(() => {
    if (category === 'all') return allAwards;
    return allAwards.filter((a) => a.categoryKey === category);
  }, [allAwards, category]);

  const handleAwardActivate = (award) => {
    if (award.blogId && blogPostsData?.[award.blogId]) {
      onOpenBlog(award.blogId);
      return;
    }
    if (award.pdfUrl) {
      window.open(normalizeAssetUrl(award.pdfUrl), '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="page-shell trophies-page">
      <section className="page-hero">
        <div className="grid-12 trophies-hero-grid">
          <div className="col-8 start-1">
            <h1 className="page-title">
              <OdometerNumber value={allAwards.length} /> trophies &amp; honours.
            </h1>
            <p className="page-lead">
              Custom Fusion 360 trophies and beveled crystal certificate vitrines from robotics
              championships, hackathons, olympiads, and athletics.
            </p>
          </div>

          <div className="col-4 start-9 trophies-mode-col">
            <button
              type="button"
              className="pill-ghost trophies-toggle-btn"
              aria-pressed={viewMode === 'ledger'}
              onClick={() => setViewMode((m) => (m === '3d' ? 'ledger' : '3d'))}
            >
              {viewMode === '3d' ? (
                <>
                  <List size={16} aria-hidden="true" />
                  <span>20-Award Ledger</span>
                </>
              ) : (
                <>
                  <Box size={16} aria-hidden="true" />
                  <span>3D Trophy Room</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {viewMode === '3d' ? (
        <section className="trophy-3d-band" aria-label="3D F1 Factory Trophy Room">
          <div className="grid-12">
            <div className="col-12 start-1">
              <TrophyRoomCanvas
                achievementsData={achievementsData}
                blogPostsData={blogPostsData}
                onOpenBlog={onOpenBlog}
                modalOpen={modalOpen}
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="trophy-ledger-band" aria-label="All 20 awards ledger">
          <div className="grid-12">
            <div
              className="col-12 start-1 filter-tabs trophy-filter-tabs"
              role="tablist"
              aria-label="Filter awards by category"
            >
              {LEDGER_CATEGORIES.map((cat) => {
                const isActive = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`filter-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => setCategory(cat.id)}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="trophy-filter-pill"
                        className="filter-tab-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      />
                    )}
                    <span className="filter-tab-label">
                      {cat.label}{' '}
                      <span className="filter-tab-count mono tabular-nums">{counts[cat.id]}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="col-12 start-1 ledger-list">
              {filteredAwards.map((award, idx) => {
                const hasBlog = Boolean(award.blogId && blogPostsData?.[award.blogId]);
                const hasPdf = Boolean(award.pdfUrl);
                const interactive = hasBlog || hasPdf;
                const actionLabel = hasBlog ? 'Field Note' : hasPdf ? 'Certificate PDF' : null;

                return (
                  <div key={award.id} className="ledger-row-wrap">
                    {interactive ? (
                      <button
                        type="button"
                        className="ledger-row"
                        onClick={() => handleAwardActivate(award)}
                      >
                        <span className="ledger-idx mono tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="ledger-title-col">
                          <span className="ledger-name">{award.title}</span>
                          <span className="ledger-sub mono">{award.categoryLabel}</span>
                        </span>
                        <span className="ledger-desc-col">
                          <span className="ledger-desc">{award.description}</span>
                        </span>
                        <span className="ledger-status-col">
                          <span className="ledger-status mono tabular-nums">{award.date}</span>
                          {actionLabel && (
                            <span className="ledger-action-hint mono">
                              {actionLabel} <ArrowUpRight size={14} aria-hidden="true" />
                            </span>
                          )}
                        </span>
                      </button>
                    ) : (
                      <div className="ledger-row is-static">
                        <span className="ledger-idx mono tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="ledger-title-col">
                          <span className="ledger-name">{award.title}</span>
                          <span className="ledger-sub mono">{award.categoryLabel}</span>
                        </span>
                        <span className="ledger-desc-col">
                          <span className="ledger-desc">{award.description}</span>
                        </span>
                        <span className="ledger-status-col">
                          <span className="ledger-status mono tabular-nums">{award.date}</span>
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
