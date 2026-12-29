import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { projectsData } from '../data/portfolioData.js';
import OdometerNumber from '../components/OdometerNumber.jsx';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'featured', label: 'Featured' },
  { id: 'ai-ml', label: 'AI & ML' },
  { id: 'robotics', label: 'Robotics' },
  { id: 'tools-apps', label: 'Tools & Apps' },
  { id: 'in-build', label: 'In Build' }
];

function splitTitle(fullTitle) {
  const parts = String(fullTitle || '').split(/\s+—\s+/);
  return {
    name: parts[0] || fullTitle,
    subtitle: parts[1] || ''
  };
}

export default function GaragePage({ onOpenProject }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [query, setQuery] = useState('');

  const allProjects = useMemo(() => {
    const completed = (projectsData.completed || []).map((p) => ({ ...p, isInProgress: false }));
    const inProgress = (projectsData.inProgress || []).map((p) => ({ ...p, isInProgress: true }));
    return [...completed, ...inProgress];
  }, []);

  const categoryCounts = useMemo(() => {
    return {
      all: allProjects.length,
      featured: allProjects.filter((p) => p.showcase).length,
      'ai-ml': allProjects.filter((p) => p.category === 'ai-ml').length,
      robotics: allProjects.filter((p) => p.category === 'robotics').length,
      'tools-apps': allProjects.filter((p) => p.category === 'tools-apps').length,
      'in-build': allProjects.filter((p) => p.isInProgress).length
    };
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProjects.filter((p) => {
      if (activeCategory === 'featured' && !p.showcase) return false;
      if (activeCategory === 'ai-ml' && p.category !== 'ai-ml') return false;
      if (activeCategory === 'robotics' && p.category !== 'robotics') return false;
      if (activeCategory === 'tools-apps' && p.category !== 'tools-apps') return false;
      if (activeCategory === 'in-build' && !p.isInProgress) return false;

      if (!q) return true;
      const blob = `${p.title} ${p.description} ${p.status} ${(p.tags || []).join(' ')}`.toLowerCase();
      return blob.includes(q);
    });
  }, [allProjects, activeCategory, query]);

  return (
    <div className="page-shell garage-page">
      <section className="page-hero">
        <div className="grid-12">
          <div className="col-9 start-1">
            <h1 className="page-title">
              <OdometerNumber value={allProjects.length} /> systems built &amp; documented.
            </h1>
            <p className="page-lead">
              Every shipped build, competition robot, research prototype, and active R&amp;D
              experiment — successes and honest work-in-progress alike.
            </p>
          </div>
        </div>
      </section>

      <section className="garage-controls-band" aria-label="Filter and search builds">
        <div className="grid-12 garage-controls-grid">
          <div className="col-8 start-1 filter-tabs" role="tablist" aria-label="Project categories">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`filter-tab${isActive ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="garage-filter-pill"
                      className="filter-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    />
                  )}
                  <span className="filter-tab-label">
                    {cat.label}{' '}
                    <span className="filter-tab-count mono tabular-nums">
                      {categoryCounts[cat.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="col-4 start-9 garage-search-wrap">
            <label htmlFor="garage-search-input" className="visually-hidden">
              Search builds by name, language, or hardware
            </label>
            <Search size={15} className="garage-search-icon" aria-hidden="true" />
            <input
              id="garage-search-input"
              type="search"
              className="garage-search-input"
              placeholder="Search builds, Go, YOLO, Swift…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="garage-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="garage-ledger-band" aria-label="Projects list">
        <div className="grid-12">
          <div className="col-12 start-1">
            <div className="ledger-meta-bar">
              <span className="mono-meta tabular-nums">
                Showing {filteredProjects.length} of {allProjects.length} builds
              </span>
            </div>

            {filteredProjects.length === 0 ? (
              <div className="empty-state">
                <p>No builds match &ldquo;{query}&rdquo; in this category.</p>
                <button
                  type="button"
                  className="pill-ghost"
                  onClick={() => {
                    setActiveCategory('all');
                    setQuery('');
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="ledger-list">
                {filteredProjects.map((project, idx) => {
                  const { name, subtitle } = splitTitle(project.title);
                  return (
                    <div key={project.id} className="ledger-row-wrap">
                      <button
                        type="button"
                        className="ledger-row"
                        onClick={() => onOpenProject(project)}
                      >
                        <span className="ledger-idx mono tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="ledger-title-col">
                          <span className="ledger-name">{name}</span>
                          {subtitle && <span className="ledger-sub">{subtitle}</span>}
                        </span>
                        <span className="ledger-desc-col">
                          <span className="ledger-desc">
                            {project.showcaseDescription || project.description}
                          </span>
                          <span className="ledger-tags mono">
                            {(project.tags || []).join(' · ')}
                          </span>
                        </span>
                        <span className="ledger-status-col">
                          <span
                            className={`ledger-status mono${
                              project.isInProgress ? ' is-progress' : ''
                            }`}
                          >
                            {project.status}
                          </span>
                          <ArrowUpRight size={17} className="build-arrow" aria-hidden="true" />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
