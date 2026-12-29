import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import './motion-fx.css';

function FocusWord({ word, index, total, progress }) {
  const overlap = total > 4 ? 0.22 : 0.4;
  const start = total <= 1 ? 0 : (index / total) * (1 - overlap);
  const end = Math.min(1, start + overlap);

  const opacity = useTransform(progress, [start, end], [0.16, 1]);
  const blurPx = useTransform(progress, [start, end], [5, 0]);
  const filter = useTransform(blurPx, (v) =>
    v <= 0.05 ? 'none' : `blur(${v.toFixed(2)}px)`
  );

  return (
    <motion.span
      className="mfx-focus-word"
      aria-hidden="true"
      style={{ opacity, filter }}
    >
      {word}
    </motion.span>
  );
}

export default function ScrollFocusStatement({ text = '', className = '' }) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.42'],
  });

  const cleanText = String(text ?? '').trim();
  const words = cleanText ? cleanText.split(/\s+/) : [];

  if (shouldReduceMotion) {
    return (
      <p
        ref={containerRef}
        className={`mfx-focus-statement ${className}`.trim()}
        aria-label={cleanText}
      >
        <span aria-hidden="true">{cleanText}</span>
      </p>
    );
  }

  return (
    <p
      ref={containerRef}
      className={`mfx-focus-statement ${className}`.trim()}
      aria-label={cleanText}
    >
      {words.map((word, index) => (
        <span key={`${index}-${word}`} aria-hidden="true">
          <FocusWord
            word={word}
            index={index}
            total={words.length}
            progress={scrollYProgress}
          />
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </p>
  );
}
