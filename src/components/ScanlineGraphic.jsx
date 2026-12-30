import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './motion-fx.css';

const F1_ASCII = [
  '   ___                 __                                       ',
  '  /   \\               /  \\                                      ',
  ' |  =  |_____________/____\\______                               ',
  ' |_____|________|_________|______\\_______                       ',
  '    |  |   ____ |  _____  |   ___________\\__________            ',
  '    |__|  /    \\|_/     \\_|  /                      \\_____      ',
  '    /___\\| (()) |________|__|  ____            ____       \\__   ',
  '   /     |\\____/____________\\_/    \\__________/    \\_________|  ',
  '  |______|____________________| (()) ________| (()) |________|  ',
  '                               \\____/         \\____/            ',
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
            lineHeight: 1.25,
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
                color: i === 2 ? 'var(--accent)' : i <= 3 || i >= 8 ? 'var(--ink)' : 'var(--ink-muted)',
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
