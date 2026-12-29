import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import './motion-fx.css';

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function ScrollHairline({ className = '' }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    once: true,
    amount: 'some',
    margin: '0px 0px -16px 0px',
  });

  return (
    <div
      ref={ref}
      className={`mfx-hairline-wrap ${className}`.trim()}
      aria-hidden="true"
    >
      <motion.span
        className="mfx-hairline-bar"
        initial={shouldReduceMotion ? { scaleX: 1 } : { scaleX: 0 }}
        animate={shouldReduceMotion || isInView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.6,
          ease: EASE_OUT,
        }}
      />
    </div>
  );
}
