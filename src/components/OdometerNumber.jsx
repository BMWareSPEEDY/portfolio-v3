import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import './motion-fx.css';

const EASE_OUT = [0.16, 1, 0.3, 1];
const DIGIT_STRIP = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
];
const CELL_HEIGHT_EM = 1.24;

function OdometerColumn({ digit, columnOrder, active, shouldReduceMotion }) {
  const extraTurns = Math.min(columnOrder, 2);
  const targetIndex = extraTurns * 10 + digit;
  const targetY = `-${(targetIndex * CELL_HEIGHT_EM).toFixed(3)}em`;
  const duration = Math.min(0.68 + columnOrder * 0.07, 0.96);

  return (
    <span className="mfx-odometer-slot" aria-hidden="true">
      <motion.span
        className="mfx-odometer-strip"
        initial={shouldReduceMotion ? { y: targetY } : { y: '0em' }}
        animate={active || shouldReduceMotion ? { y: targetY } : { y: '0em' }}
        transition={{
          duration: shouldReduceMotion ? 0 : duration,
          ease: EASE_OUT,
        }}
      >
        {DIGIT_STRIP.map((num, idx) => (
          <span key={idx} className="mfx-odometer-digit">
            {num}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export default function OdometerNumber({ value, suffix = '', className = '' }) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(ref, {
    once: true,
    amount: 'some',
  });

  const displayStr = value === null || value === undefined ? '' : String(value);
  const chars = Array.from(displayStr);
  const totalDigits = chars.reduce(
    (count, ch) => (ch >= '0' && ch <= '9' ? count + 1 : count),
    0
  );

  let seenDigits = 0;
  const tokens = chars.map((ch, idx) => {
    if (ch >= '0' && ch <= '9') {
      const columnOrder = seenDigits;
      const posFromRight = totalDigits - 1 - seenDigits;
      seenDigits += 1;
      return {
        type: 'digit',
        digit: Number(ch),
        columnOrder,
        key: `d-${posFromRight}`,
      };
    }
    return {
      type: 'static',
      char: ch,
      key: `s-${idx}-${ch}`,
    };
  });

  const accessibleLabel = `${displayStr}${suffix}`;

  return (
    <span
      ref={ref}
      className={`mfx-odometer ${className}`.trim()}
      aria-label={accessibleLabel}
    >
      {shouldReduceMotion ? (
        <span className="mfx-odometer-static" aria-hidden="true">
          {accessibleLabel}
        </span>
      ) : (
        <>
          {tokens.map((token) =>
            token.type === 'digit' ? (
              <OdometerColumn
                key={token.key}
                digit={token.digit}
                columnOrder={token.columnOrder}
                active={isInView}
                shouldReduceMotion={false}
              />
            ) : (
              <span
                key={token.key}
                className="mfx-odometer-static"
                aria-hidden="true"
              >
                {token.char}
              </span>
            )
          )}
          {suffix ? (
            <span className="mfx-odometer-suffix" aria-hidden="true">
              {suffix}
            </span>
          ) : null}
        </>
      )}
    </span>
  );
}
