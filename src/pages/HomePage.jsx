import { useMemo, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  projectsData,
  blogPostsData,
  profileInfo,
  getSortedBlogPosts
} from '../data/portfolioData.js';
import OpenGLHeroCanvas from '../components/OpenGLHeroCanvas.jsx';
import ScrollFocusStatement from '../components/ScrollFocusStatement.jsx';
import ScanlineGraphic from '../components/ScanlineGraphic.jsx';
import ScrollHairline from '../components/ScrollHairline.jsx';
import LightsOutGame from '../components/LightsOutGame.jsx';

const LANDMARK_AWARDS = [
  {
    id: 'wro2026',
    lead: '7th in Asia',
    trail: 'WRO 2026 Future Engineers, Asia-Pacific Open Championship, Team YO ERROR 404.',
    blogId: 'wro2026'
  },
  {
    id: 'veritas-ai-2026',
    lead: 'Excellence Award',
    trail:
      'VERITAS AI Hackathon 2026 for UrbanFLOW — predicting flood depth 8,690× faster than SWMM.',
    blogId: 'veritas-ai-2026'
  },
  {
    id: 'icsc2026',
    lead: 'Top 7% globally',
    trail: 'International Computer Science Competition (ICSC) 2026 Finalist.',
    blogId: 'icsc2026'
  },
  {
    id: 'materov2026',
    lead: 'India national champions',
    trail: 'MATE ROV 2025 & 2026 Regional Champions with Team Orcas.',
    blogId: 'materov2026'
  },
  {
    id: 'hackmars2026',
    lead: 'Track Winner × 2',
    trail: 'Hackmars 2026 (ErgoLearn AI) & NorCal Hacks 2026 (Verde).',
    blogId: 'hackmars2026'
  }
];

const FEATURED_BUILD_IDS = [
  'urbanflow',
  'semsearch',
  'wro26',
  'peek',
  'ergolearn-ai',
  'meshcraft-ai'
];

const BENCH_BUILD_IDS = ['local-ai', 'iphone-13-ai', 'chess-bot-v2', 'peek-voice'];

function splitTitle(fullTitle) {
  const parts = String(fullTitle || '').split(/\s+—\s+/);
  return {
    name: parts[0] || fullTitle,
    subtitle: parts[1] || ''
  };
}

function cleanDateLabel(meta) {
  return String(meta || '').replace(/^Published on\s+/i, '').trim();
}

export default function HomePage({ onNavigate, onOpenBlog, onOpenProject }) {
  const heroRef = useRef(null);
  const portraitRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start']
  });

  const { scrollYProgress: portraitScroll } = useScroll({
    target: portraitRef,
    offset: ['start end', 'end start']
  });

  const portraitY = useTransform(portraitScroll, [0, 1], [-20, 20]);

  const selectedBuilds = useMemo(() => {
    const byId = new Map((projectsData.completed || []).map((p) => [p.id, p]));
    return FEATURED_BUILD_IDS.map((id) => byId.get(id)).filter(Boolean);
  }, []);

  const benchBuilds = useMemo(() => {
    const byId = new Map((projectsData.inProgress || []).map((p) => [p.id, p]));
    const ordered = BENCH_BUILD_IDS.map((id) => byId.get(id)).filter(Boolean);
    return ordered.length ? ordered : projectsData.inProgress || [];
  }, []);

  const latestNotes = useMemo(() => {
    return getSortedBlogPosts().slice(0, 4);
  }, []);

  const totalProjects =
    (projectsData.completed?.length || 0) + (projectsData.inProgress?.length || 0);
  const totalNotes = Object.keys(blogPostsData || {}).length;

  const email = profileInfo?.email || 'ayanshpaliwal2012@gmail.com';
  const github = profileInfo?.github || 'https://github.com/BMWareSPEEDY';

  return (
    <div className="home-page">
      {/* Band 1 — Full-Bleed Image Collage Hero (100svh) */}
      <section ref={heroRef} className="hero-band" aria-label="Introduction">
        <div className="hero-collage-bg" aria-hidden="true">
          <img src="assets/hero_bg.webp" alt="" className="hero-collage-tile tile-1" loading="eager" decoding="async" />
          <img src="assets/IMG_4175.webp" alt="" className="hero-collage-tile tile-2" loading="eager" decoding="async" />
          <img src="assets/IMG_2333.webp" alt="" className="hero-collage-tile tile-3" loading="eager" decoding="async" />
          <img src="assets/materov_2025.webp" alt="" className="hero-collage-tile tile-4" loading="eager" decoding="async" />
          <img src="assets/techkriti_2025.webp" alt="" className="hero-collage-tile tile-5" loading="eager" decoding="async" />
          <img src="assets/tisb_Hacks_2025.webp" alt="" className="hero-collage-tile tile-6" loading="eager" decoding="async" />
          <div className="hero-collage-scrim" />
        </div>

        <div className="grid-12 hero-inner">
          <div className="col-9 start-1 hero-copy">
            <h1 className="hero-headline">Building robots, AI, and tools from scratch.</h1>
            <p className="hero-subhead">
              9th-grade student at TISB, Bengaluru — working on autonomous systems, local-first
              software, and machine learning.
            </p>
            <div className="hero-actions">
              <a
                href="#/garage"
                className="pill-accent"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/garage');
                }}
              >
                <span>Explore Projects</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
              <a
                href="#/trophies"
                className="hero-quiet-link"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/trophies');
                }}
              >
                <span>Trophy Room</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2 — Scroll-Focus Editorial Statement */}
      <section className="band statement-band" aria-label="Engineering philosophy">
        <div className="grid-12">
          <div className="col-10 start-1">
            <ScrollFocusStatement
              text="From laser-cut acrylic and YOLOv11 vision to Go semantic search and graph neural networks — I design, wire, and ship the whole stack myself."
              className="home-focus-statement"
            />
          </div>
        </div>
      </section>

      {/* Band 3 — Editorial Portrait + Honest Bio + 2x2 Open Metadata + Hairline Links */}
      <section className="band bio-band" aria-labelledby="bio-heading">
        <div className="grid-12 bio-grid">
          <figure ref={portraitRef} className="col-5 start-1 bio-portrait-wrap">
            <div className="bio-portrait-frame">
              <motion.img
                src={profileInfo?.portrait || 'assets/profile_picture_opt.webp'}
                alt={profileInfo?.portraitAlt || 'Ayansh Paliwal'}
                width={profileInfo?.portraitWidth || 1200}
                height={profileInfo?.portraitHeight || 900}
                loading="eager"
                decoding="async"
                className="bio-portrait-img"
                style={shouldReduceMotion ? undefined : { y: portraitY }}
              />
            </div>
            <figcaption className="mono-meta bio-portrait-caption">
              Ayansh Paliwal · Bengaluru, 2026
            </figcaption>
          </figure>

          <div className="col-6 start-7 bio-copy-col">
            <h2 id="bio-heading" className="section-display-sm">
              Building across hardware &amp; software.
            </h2>
            <div className="bio-prose">
              <p>
                I work at the intersection of robotics and machine learning — building autonomous
                vehicles, underwater ROVs, physics-guided neural models, and fast local-first
                software that runs without a cloud tether.
              </p>
              <p>
                I started coding at age 10, finished all 10 levels of abacus by 11, and hold a Red
                belt in Karate at Moo Duk Kwan. Away from the bench, I follow Formula 1 closely —
                supporting Max Verstappen and Red Bull Racing — and have a deep appreciation for BMW
                engineering and motorsport telemetry.
              </p>
            </div>

            <dl className="bio-meta-grid">
              <div className="bio-meta-item">
                <dt>School</dt>
                <dd>TISB, Bengaluru</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Grade</dt>
                <dd>9th Grade</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Coding since</dt>
                <dd>Age 10</dd>
              </div>
              <div className="bio-meta-item">
                <dt>Focus</dt>
                <dd>Robotics &amp; ML</dd>
              </div>
            </dl>

            <div className="hairline-links">
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="hairline-link-row"
              >
                <span>GitHub</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a href={`mailto:${email}`} className="hairline-link-row">
                <span>Email</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a
                href="#/about"
                className="hairline-link-row"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about');
                }}
              >
                <span>About &amp; Education</span>
                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4 — Scanline Motif + Scroll-Lit Two-Tone Landmark Awards */}
      <section className="band awards-band" aria-labelledby="awards-heading">
        <div className="grid-12">
          <div className="col-8 start-1 awards-header">
            <h2 id="awards-heading" className="section-display">
              What I came home with.
            </h2>
            <ScanlineGraphic className="awards-scanline" />
          </div>

          <div className="col-12 start-1 awards-list">
            {LANDMARK_AWARDS.map((award) => (
              <div key={award.id} className="award-entry">
                <ScrollHairline />
                <button
                  type="button"
                  className="award-row-btn"
                  onClick={() => onOpenBlog(award.blogId)}
                >
                  <span className="award-two-tone">
                    <span className="award-lead">{award.lead}</span>{' '}
                    <span className="award-trail">{award.trail}</span>
                  </span>
                  <span className="award-read-cue" aria-hidden="true">
                    <ArrowUpRight size={20} />
                  </span>
                </button>
              </div>
            ))}
            <ScrollHairline />
          </div>

          <div className="col-12 start-1 awards-footer">
            <a
              href="#/trophies"
              className="editorial-cta-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/trophies');
              }}
            >
              <span>See all 20 awards &amp; 3D Trophy Room</span>
              <ArrowRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Band 5 — Selected Builds (Asymmetric 12-Col Feature Index) */}
      <section className="band builds-band" aria-labelledby="builds-heading">
        <div className="grid-12">
          <div className="col-8 start-1 section-head">
            <h2 id="builds-heading" className="section-display">
              Systems shipped end to end.
            </h2>
          </div>

          <div className="col-12 start-1 builds-index">
            {selectedBuilds.map((project, idx) => {
              const { name } = splitTitle(project.title);
              return (
                <div key={project.id} className="build-entry">
                  <ScrollHairline />
                  <button
                    type="button"
                    className="build-row grid-12-sub"
                    onClick={() => onOpenProject(project)}
                  >
                    <span className="build-idx mono tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="build-name">{name}</span>
                    <span className="build-summary-col">
                      <span className="build-desc">
                        {project.showcaseDescription || project.description}
                      </span>
                      <span className="build-stack mono">
                        {(project.tags || []).slice(0, 4).join(' · ')}
                      </span>
                    </span>
                    <span className="build-status-col">
                      <span className="build-status mono">{project.status}</span>
                      <ArrowUpRight size={17} className="build-arrow" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              );
            })}
            <ScrollHairline />
          </div>

          <div className="col-12 start-1 builds-footer">
            <a
              href="#/garage"
              className="pill-ink"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/garage');
              }}
            >
              <span>All {totalProjects} projects</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Band 6 — "On the Bench" R&D Macro Band */}
      <section className="band bench-band" aria-labelledby="bench-heading">
        <div className="grid-12">
          <div className="col-8 start-1 section-head">
            <h2 id="bench-heading" className="section-display">
              What&rsquo;s on the bench.
            </h2>
          </div>

          <div className="col-12 start-1 bench-table">
            {benchBuilds.map((project) => {
              const { name, subtitle } = splitTitle(project.title);
              return (
                <div key={project.id} className="bench-entry">
                  <ScrollHairline />
                  <button
                    type="button"
                    className="bench-row"
                    onClick={() => onOpenProject(project)}
                  >
                    <span className="bench-name-col">
                      <span className="bench-name">{name}</span>
                      {subtitle && <span className="bench-sub">{subtitle}</span>}
                    </span>
                    <span className="bench-stack mono">{(project.tags || []).join(' · ')}</span>
                    <span className="bench-status-col">
                      <span className="bench-status mono">{project.status}</span>
                      <ArrowUpRight size={16} className="build-arrow" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              );
            })}
            <ScrollHairline />
          </div>

        </div>
      </section>

      {/* Band 7 — Recent Notes & Lights Out */}
      <section className="band pitwall-lights-band" aria-labelledby="pitwall-home-heading">
        <div className="grid-12 pitwall-lights-grid">
          <div className="col-6 start-1 pitwall-playlist-col">
            <h2 id="pitwall-home-heading" className="section-display-sm">
              Recent notes.
            </h2>

            <ul className="playlist-list">
              {latestNotes.map((post) => (
                <li key={post.id} className="playlist-item">
                  <button
                    type="button"
                    className="playlist-btn"
                    onClick={() => onOpenBlog(post.id)}
                  >
                    <span className="playlist-dot" aria-hidden="true" />
                    <span className="playlist-title">{post.title}</span>
                    <span className="playlist-date mono tabular-nums">
                      {post.date || cleanDateLabel(post.meta)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <a
              href="#/pit-wall"
              className="editorial-cta-link playlist-all-link"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/pit-wall');
              }}
            >
              <span>Read all {totalNotes} notes</span>
              <ArrowRight size={17} aria-hidden="true" />
            </a>
          </div>

          <div className="col-5 start-8 lights-home-col">
            <LightsOutGame compact />
          </div>
        </div>
      </section>
    </div>
  );
}
