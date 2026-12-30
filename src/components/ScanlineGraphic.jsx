import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './motion-fx.css';

// Clean, minimal F1 ground-effect side-profile silhouette in monospace ASCII.
// Balanced height-to-length ratio with Corsa Red DRS/airbox accent.
const F1_ASCII = [
  '  .-----.                 .---.                                  ',
  '  | === |________________/  o  \\                                 ',
  '  |-----|               /  ===  \\___                             ',
  '   |   |_______________/   ____     \\____                        ',
  '   |   |     _________/   /    \\___      \\_________              ',
  '   |---|    /  ____  \\___/         \\_____          \\_____        ',
  '       |   /  /    \\                     \\____   ____    \\___    ',
  '   .___|__/  |  ()  |_________________________| /    \\       \\__ ',
  '  |_______\\   \\____/___________________________|  ()  |_________|',
  '           \\__/                                 \\____/           ',
];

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
            fontSize: 'clamp(0.45rem, 1.05vw, 0.78rem)',
            lineHeight: 1.18,
            letterSpacing: '0.02em',
            color: 'var(--ink-muted)',
            margin: 0,
            padding: '0.75rem 0 0.5rem',
            borderBottom: '1px solid var(--hairline)',
            overflow: 'hidden',
            whiteSpace: 'pre',
          }}
        >
          {F1_ASCII.map((line, i) => (
            <span
              key={i}
              style={{
                display: 'block',
                color: i === 1 ? 'var(--accent)' : i <= 2 || i >= 8 ? 'var(--ink)' : 'var(--ink-muted)',
              }}
            >
              {line}
            </span>
          ))}
        </pre>
      </motion.div>
    </div>
  );
}
