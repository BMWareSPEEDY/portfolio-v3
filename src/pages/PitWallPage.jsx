import { useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { getSortedBlogPosts } from '../data/portfolioData.js';
import OdometerNumber from '../components/OdometerNumber.jsx';

function cleanDateLabel(meta) {
  return String(meta || '').replace(/^Published on\s+/i, '').trim();
}

export default function PitWallPage({ onOpenBlog }) {
  const posts = useMemo(() => getSortedBlogPosts(), []);

  return (
    <div className="page-shell pitwall-page">
      <section className="page-hero">
        <div className="grid-12">
          <div className="col-9 start-1">
            <h1 className="page-title">
              <OdometerNumber value={posts.length} /> field notes &amp; debriefs.
            </h1>
            <p className="page-lead">
              Competition recaps, architecture notes, hardware failures, and lessons learned across
              robotics, hackathons, and research.
            </p>
          </div>
        </div>
      </section>

      <section className="pitwall-list-band" aria-label="All field notes">
        <div className="grid-12">
          <div className="col-12 start-1 pitwall-index">
            {posts.map((post, idx) => (
              <article key={post.id} className="pitwall-row-wrap">
                <button
                  type="button"
                  className="pitwall-row"
                  onClick={() => onOpenBlog(post.id)}
                >
                  <span className="pitwall-idx mono tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <span className="pitwall-thumb-wrap">
                    {post.thumbnail ? (
                      <img
                        src={post.thumbnail}
                        alt={post.thumbnailAlt || ''}
                        width={post.thumbnailWidth || 320}
                        height={post.thumbnailHeight || 200}
                        loading="lazy"
                        decoding="async"
                        className="pitwall-thumb"
                      />
                    ) : (
                      <span className="pitwall-thumb-placeholder mono" aria-hidden="true">
                        NOTE {String(idx + 1).padStart(2, '0')}
                      </span>
                    )}
                  </span>

                  <span className="pitwall-copy-col">
                    <span className="pitwall-title">{post.title}</span>
                    <span className="pitwall-excerpt">{post.excerpt}</span>
                  </span>

                  <span className="pitwall-meta-col">
                    <span className="pitwall-date mono tabular-nums">
                      {post.date || cleanDateLabel(post.meta)}
                    </span>
                    <span className="pitwall-readtime mono tabular-nums">
                      {post.readTime || '3 min read'}
                    </span>
                    <ArrowUpRight size={17} className="build-arrow" aria-hidden="true" />
                  </span>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
