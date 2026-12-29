import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './motion-fx.css';

// Precision horizontal scanline bars forming a stylized F1 ground-effect aero chassis silhouette.
// Coordinates live on a 640x112 grid with a crisp 6.5px vertical scan pitch.
const SCAN_BARS = [
  // Row 0 — Rear wing upper flap & airbox roll hoop crest
  { x: 24, y: 8, w: 68, tone: 'ink', op: 0.92 },
  { x: 248, y: 8, w: 40, tone: 'ink', op: 0.9 },

  // Row 1 — Rear wing mainplane, DRS telemetry accent tick, airbox intake
  { x: 18, y: 14.5, w: 78, tone: 'ink', op: 0.84 },
  { x: 102, y: 14.5, w: 16, tone: 'accent', op: 0.95 },
  { x: 230, y: 14.5, w: 72, tone: 'ink', op: 0.82 },

  // Row 2 — Rear wing endplate & shark-fin spine
  { x: 16, y: 21, w: 72, tone: 'muted', op: 0.72 },
  { x: 136, y: 21, w: 180, tone: 'muted', op: 0.78 },

  // Row 3 — Rear endplate, engine cover, halo upper arch
  { x: 20, y: 27.5, w: 62, tone: 'muted', op: 0.64 },
  { x: 122, y: 27.5, w: 206, tone: 'muted', op: 0.74 },
  { x: 334, y: 27.5, w: 54, tone: 'ink', op: 0.9 },

  // Row 4 — Rear beam, cowling slope, halo leading strut
  { x: 28, y: 34, w: 54, tone: 'muted', op: 0.56 },
  { x: 112, y: 34, w: 226, tone: 'muted', op: 0.72 },
  { x: 368, y: 34, w: 48, tone: 'ink', op: 0.84 },

  // Row 5 — Rear crash structure, sidepod shoulder & monocoque deck
  { x: 42, y: 40.5, w: 48, tone: 'muted', op: 0.52 },
  { x: 110, y: 40.5, w: 342, tone: 'muted', op: 0.78 },

  // Row 6 — Rear tire crest, sculpted sidepod undercut & cockpit sill
  { x: 102, y: 47, w: 44, tone: 'muted', op: 0.44 },
  { x: 158, y: 47, w: 336, tone: 'ink', op: 0.86 },

  // Row 7 — Rear wheel upper, main tub & nosecone bridge
  { x: 94, y: 53.5, w: 58, tone: 'muted', op: 0.48 },
  { x: 162, y: 53.5, w: 374, tone: 'muted', op: 0.8 },

  // Row 8 — Rear wheel, Venturi sidepod & nosecone taper
  { x: 90, y: 60, w: 66, tone: 'muted', op: 0.54 },
  { x: 164, y: 60, w: 306, tone: 'muted', op: 0.76 },
  { x: 482, y: 60, w: 48, tone: 'muted', op: 0.46 },
  { x: 538, y: 60, w: 44, tone: 'ink', op: 0.82 },

  // Row 9 — Rear wheel center, lower sidepod, front wheel upper, nose tip
  { x: 88, y: 66.5, w: 70, tone: 'muted', op: 0.58 },
  { x: 166, y: 66.5, w: 302, tone: 'muted', op: 0.74 },
  { x: 476, y: 66.5, w: 60, tone: 'muted', op: 0.52 },
  { x: 544, y: 66.5, w: 64, tone: 'ink', op: 0.88 },

  // Row 10 — Rear wheel lower, floor edge wing, front wheel center, nose tip
  { x: 88, y: 73, w: 70, tone: 'muted', op: 0.58 },
  { x: 166, y: 73, w: 300, tone: 'ink', op: 0.76 },
  { x: 474, y: 73, w: 64, tone: 'muted', op: 0.56 },
  { x: 546, y: 73, w: 76, tone: 'muted', op: 0.84 },

  // Row 11 — Diffuser exit, rear tire, Venturi floor, front wheel, front wing upper flap
  { x: 48, y: 79.5, w: 34, tone: 'muted', op: 0.45 },
  { x: 90, y: 79.5, w: 66, tone: 'muted', op: 0.54 },
  { x: 164, y: 79.5, w: 302, tone: 'muted', op: 0.68 },
  { x: 476, y: 79.5, w: 60, tone: 'muted', op: 0.56 },
  { x: 552, y: 79.5, w: 80, tone: 'ink', op: 0.86 },

  // Row 12 — Rear tire base, floor plank, front tire lower, front wing mainplane
  { x: 94, y: 86, w: 58, tone: 'muted', op: 0.5 },
  { x: 160, y: 86, w: 306, tone: 'muted', op: 0.54 },
  { x: 480, y: 86, w: 52, tone: 'muted', op: 0.52 },
  { x: 556, y: 86, w: 78, tone: 'muted', op: 0.78 },

  // Row 13 — Contact patches & front wing endplate footplate
  { x: 102, y: 92.5, w: 42, tone: 'muted', op: 0.44 },
  { x: 486, y: 92.5, w: 40, tone: 'muted', op: 0.46 },
  { x: 562, y: 92.5, w: 68, tone: 'muted', op: 0.62 },
];

const TONE_FILL = {
  ink: 'var(--ink, #f4f6fb)',
  muted: 'var(--ink-muted, #9aaacf)',
  accent: 'var(--accent, #b3f24f)',
};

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
        <svg
          className="mfx-scanline-svg"
          viewBox="0 0 640 106"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMinYMid meet"
          aria-hidden="true"
          focusable="false"
        >
          {SCAN_BARS.map((bar, idx) => (
            <rect
              key={idx}
              x={bar.x}
              y={bar.y}
              width={bar.w}
              height="3.4"
              rx="0.75"
              fill={TONE_FILL[bar.tone]}
              fillOpacity={bar.op}
            />
          ))}
          <rect
            x="0"
            y="102"
            width="640"
            height="1"
            fill="var(--hairline, rgba(154, 170, 207, 0.16))"
          />
        </svg>
      </motion.div>
    </div>
  );
}
