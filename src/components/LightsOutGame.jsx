import { useCallback, useEffect, useRef, useState } from 'react';
import OdometerNumber from './OdometerNumber.jsx';

const BEST_KEY = 'lo-best-ms';
const BULB_COUNT = 5;

const VERDICTS = [
  { max: 180, text: 'Alien reaction — that is a front-row launch.' },
  { max: 220, text: 'Race-winning start.' },
  { max: 260, text: 'Solid launch, no wheelspin.' },
  { max: 320, text: 'A little wheelspin off the line.' },
  { max: Infinity, text: 'Formation-lap pace. Send it again.' }
];

function verdictFor(ms) {
  return VERDICTS.find((v) => ms < v.max).text;
}

function readBest() {
  try {
    const raw = Number(localStorage.getItem(BEST_KEY));
    return Number.isFinite(raw) && raw > 0 ? Math.round(raw) : null;
  } catch {
    return null;
  }
}

function saveBest(ms) {
  try {
    localStorage.setItem(BEST_KEY, String(Math.round(ms)));
  } catch {
    // Ignore storage errors (private browsing / blocked storage)
  }
}

export default function LightsOutGame({ compact = false }) {
  const [phase, setPhase] = useState('idle'); // idle | arming | lights | go
  const [litCount, setLitCount] = useState(0);
  const [goFlash, setGoFlash] = useState(false);
  const [lastMs, setLastMs] = useState(null);
  const [bestMs, setBestMs] = useState(() => readBest());
  const [verdict, setVerdict] = useState('Press Start or hit Space to begin.');

  const phaseRef = useRef('idle');
  const startAtRef = useRef(0);
  const timersRef = useRef([]);
  const handledPointerRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const later = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const reset = useCallback(
    (msg) => {
      clearTimers();
      phaseRef.current = 'idle';
      setPhase('idle');
      setLitCount(0);
      setGoFlash(false);
      if (msg) setVerdict(msg);
    },
    [clearTimers]
  );

  const startRun = useCallback(() => {
    clearTimers();
    phaseRef.current = 'arming';
    setPhase('arming');
    setLitCount(0);
    setGoFlash(false);
    setVerdict('Lights on — hold until they go out.');

    const firstLight = 900 + Math.random() * 1700;
    for (let i = 0; i < BULB_COUNT; i++) {
      later(() => {
        if (phaseRef.current !== 'arming' && phaseRef.current !== 'lights') return;
        phaseRef.current = 'lights';
        setPhase('lights');
        setLitCount(i + 1);
      }, firstLight + i * 480);
    }

    // Real F1-style unpredictable lights-out hold: 0.2s to 3.5s after the 5th light
    const lightsOutHold = 200 + Math.random() * 3300;
    const allLightsOnAt = firstLight + (BULB_COUNT - 1) * 480;
    later(() => {
      if (phaseRef.current !== 'arming' && phaseRef.current !== 'lights') return;
      phaseRef.current = 'go';
      startAtRef.current = performance.now();
      setPhase('go');
      setLitCount(BULB_COUNT);
      setGoFlash(true);
      setVerdict('Lights out — go go go!');
      later(() => {
        setLitCount(0);
        setGoFlash(false);
      }, 450);
    }, allLightsOnAt + lightsOutHold);
  }, [clearTimers, later]);

  const score = useCallback(() => {
    const ms = Math.max(1, Math.round(performance.now() - startAtRef.current));
    clearTimers();
    phaseRef.current = 'idle';
    setPhase('idle');
    setLitCount(0);
    setGoFlash(false);
    setLastMs(ms);

    const prevBest = readBest();
    if (prevBest === null || ms < prevBest) {
      saveBest(ms);
      setBestMs(ms);
      setVerdict(`New personal best — ${ms} ms. ${verdictFor(ms)}`);
    } else {
      setBestMs(prevBest);
      setVerdict(`${ms} ms. ${verdictFor(ms)}`);
    }
  }, [clearTimers]);

  const trigger = useCallback(() => {
    switch (phaseRef.current) {
      case 'idle':
        startRun();
        break;
      case 'arming':
      case 'lights':
        reset('Jump start — that is a penalty. Reset and go again.');
        break;
      case 'go':
        score();
        break;
      default:
        break;
    }
  }, [reset, score, startRun]);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    handledPointerRef.current = true;
    trigger();
    window.setTimeout(() => {
      handledPointerRef.current = false;
    }, 80);
  };

  const handleClick = () => {
    if (handledPointerRef.current) return;
    trigger();
  };

  const handleKeyDown = (e) => {
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) trigger();
    }
  };

  const isArmed = phase === 'arming' || phase === 'lights';
  const isGo = phase === 'go';

  const buttonLabel = isGo
    ? 'GO!'
    : isArmed
      ? 'Wait for it…'
      : lastMs !== null
        ? 'Go again'
        : 'Start';

  return (
    <section
      className={`lights-out-block${compact ? ' is-compact' : ''}`}
      aria-label="Lights Out F1 reaction test"
    >
      <div className="lo-header">
        <h3 className="lo-title">Lights Out — beat the field off the line.</h3>
        <p className="lo-desc">
          Five red lights, then a random 0.2s–3.5s hold. Hit the button or press Space the instant
          they go out.
        </p>
      </div>

      <div className="lo-gantry" aria-hidden="true">
        {Array.from({ length: BULB_COUNT }).map((_, i) => {
          const isOn = i < litCount;
          return (
            <div key={i} className="lo-housing">
              <span
                className={`lo-bulb${isOn ? ' is-on' : ''}${goFlash ? ' is-go' : ''}`}
              />
            </div>
          );
        })}
      </div>

      <div className="lo-controls">
        <button
          type="button"
          className={`lo-trigger${isArmed ? ' is-armed' : ''}${isGo ? ' is-go' : ''}`}
          onPointerDown={handlePointerDown}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          data-state={phase}
        >
          {buttonLabel}
        </button>

        <div className="lo-telemetry" aria-label="Reaction times">
          <div className="lo-metric">
            <span className="lo-metric-label">Last</span>
            <span className="lo-metric-val">
              {lastMs === null ? '--' : <OdometerNumber value={lastMs} suffix=" ms" />}
            </span>
          </div>
          <div className="lo-metric">
            <span className="lo-metric-label">Best</span>
            <span className="lo-metric-val">
              {bestMs === null ? '--' : <OdometerNumber value={bestMs} suffix=" ms" />}
            </span>
          </div>
        </div>
      </div>

      <p className="lo-verdict" role="status" aria-live="polite">
        {verdict}
      </p>
    </section>
  );
}
