import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './motion-fx.css';

// Exact 14-row horizontal-scanline F1 ground-effect silhouette rasterized from the original SVG
// onto a 72-column monospace ASCII grid with per-segment tone coloring.
const SCAN_BARS = [
  // Row 0 — Rear wing upper flap & airbox roll hoop crest
  { x: 24, r: 0, w: 68, tone: 'ink' },
  { x: 248, r: 0, w: 40, tone: 'ink' },
  // Row 1 — Rear wing mainplane, Corsa Red DRS tick, airbox intake
  { x: 18, r: 1, w: 78, tone: 'ink' },
  { x: 102, r: 1, w: 16, tone: 'accent' },
  { x: 230, r: 1, w: 72, tone: 'ink' },
  // Row 2 — Rear wing endplate & shark-fin spine
  { x: 16, r: 2, w: 72, tone: 'muted' },
  { x: 136, r: 2, w: 180, tone: 'muted' },
  // Row 3 — Rear endplate, engine cover, halo upper arch
  { x: 20, r: 3, w: 62, tone: 'muted' },
  { x: 122, r: 3, w: 206, tone: 'muted' },
  { x: 334, r: 3, w: 54, tone: 'ink' },
  // Row 4 — Rear beam, cowling slope, halo leading strut
  { x: 28, r: 4, w: 54, tone: 'muted' },
  { x: 112, r: 4, w: 226, tone: 'muted' },
  { x: 368, r: 4, w: 48, tone: 'ink' },
  // Row 5 — Rear crash structure, sidepod shoulder & monocoque deck
  { x: 42, r: 5, w: 48, tone: 'muted' },
  { x: 110, r: 5, w: 342, tone: 'muted' },
  // Row 6 — Rear tire crest, sculpted sidepod undercut & cockpit sill
  { x: 102, r: 6, w: 44, tone: 'muted' },
  { x: 158, r: 6, w: 336, tone: 'ink' },
  // Row 7 — Rear wheel upper, main tub & nosecone bridge
  { x: 94, r: 7, w: 58, tone: 'muted' },
  { x: 162, r: 7, w: 374, tone: 'muted' },
  // Row 8 — Rear wheel, Venturi sidepod & nosecone taper
  { x: 90, r: 8, w: 66, tone: 'muted' },
  { x: 164, r: 8, w: 306, tone: 'muted' },
  { x: 482, r: 8, w: 48, tone: 'muted' },
  { x: 538, r: 8, w: 44, tone: 'ink' },
  // Row 9 — Rear wheel center, lower sidepod, front wheel upper, nose tip
  { x: 88, r: 9, w: 70, tone: 'muted' },
  { x: 166, r: 9, w: 302, tone: 'muted' },
  { x: 476, r: 9, w: 60, tone: 'muted' },
  { x: 544, r: 9, w: 64, tone: 'ink' },
  // Row 10 — Rear wheel lower, floor edge wing, front wheel center, nose tip
  { x: 88, r: 10, w: 70, tone: 'muted' },
  { x: 166, r: 10, w: 300, tone: 'ink' },
  { x: 474, r: 10, w: 64, tone: 'muted' },
  { x: 546, r: 10, w: 76, tone: 'muted' },
  // Row 11 — Diffuser exit, rear tire, Venturi floor, front wheel, front wing upper flap
  { x: 48, r: 11, w: 34, tone: 'muted' },
  { x: 90, r: 11, w: 66, tone: 'muted' },
  { x: 164, r: 11, w: 302, tone: 'muted' },
  { x: 476, r: 11, w: 60, tone: 'muted' },
  { x: 552, r: 11, w: 80, tone: 'ink' },
  // Row 12 — Rear tire base, floor plank, front tire lower, front wing mainplane
  { x: 94, r: 12, w: 58, tone: 'muted' },
  { x: 160, r: 12, w: 306, tone: 'muted' },
  { x: 480, r: 12, w: 52, tone: 'muted' },
  { x: 556, r: 12, w: 78, tone: 'muted' },
  // Row 13 — Contact patches & front wing endplate footplate
  { x: 102, r: 13, w: 42, tone: 'muted' },
  { x: 486, r: 13, w: 40, tone: 'muted' },
  { x: 562, r: 13, w: 68, tone: 'muted' },
];

const COLS = 72;
const ROWS = 14;
const SCALE = COLS / 640;

const TONE_CHAR = {
  ink: '▓',
  muted: '▒',
  accent: '█',
};

const TONE_COLOR = {
  ink: 'var(--ink, #f4f6fb)',
  muted: 'var(--ink-muted, #9aaacf)',
  accent: 'var(--accent, #ef4444)',
};

function buildAsciiRows() {
  const grid = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ ch: ' ', tone: 'muted' }))
  );
  for (const bar of SCAN_BARS) {
    const c0 = Math.max(0, Math.round(bar.x * SCALE));
    const c1 = Math.min(COLS, Math.round((bar.x + bar.w) * SCALE));
    for (let c = c0; c < c1; c++) {
      grid[bar.r][c] = { ch: TONE_CHAR[bar.tone], tone: bar.tone };
    }
  }
  return grid.map((cells) => {
    const runs = [];
    for (const cell of cells) {
      const prev = runs[runs.length - 1];
      if (prev && prev.tone === cell.tone && (cell.ch === ' ' ? prev.isSpace : !prev.isSpace)) {
        prev.text += cell.ch;
      } else {
        runs.push({ tone: cell.tone, text: cell.ch, isSpace: cell.ch === ' ' });
      }
    }
    return runs;
  });
}

const ASCII_ROWS = buildAsciiRows();

export default function ScanlineGraphic({ className = '' }) {
  const wrapRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start 0.92', 'center 0.54'],
  });

  const rightInsetPct = useTransform(scrollYProgress, [0, 1], [100, 0]);
  const clipPath = useTransform(
    rightInsetPct,
    (pct) => `inset(0 ${pct.toFixed(2)}% 0 0)`
  );

  return (
    <div
      ref={wrapRef}
      className={`mfx-scanline-wrap ${className}`.trim()}
      aria-hidden="true"
    >
      <motion.div
        className="mfx-scanline-clip"
        style={{
          clipPath: shouldReduceMotion ? 'inset(0 0% 0 0)' : clipPath,
        }}
      >
        <pre
          className="mfx-ascii-car"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(0.42rem, 0.95vw, 0.72rem)',
            lineHeight: 1.05,
            letterSpacing: '0em',
            margin: 0,
            padding: '0.6rem 0 0.45rem',
            borderBottom: '1px solid var(--hairline)',
            overflow: 'hidden',
            whiteSpace: 'pre',
          }}
        >
          {ASCII_ROWS.map((runs, rIdx) => (
            <span key={rIdx} style={{ display: 'block' }}>
              {runs.map((run, cIdx) =>
                run.isSpace ? (
                  run.text
                ) : (
                  <span key={cIdx} style={{ color: TONE_COLOR[run.tone] }}>
                    {run.text}
                  </span>
                )
              )}
            </span>
          ))}
        </pre>
      </motion.div>
    </div>
  );
}
