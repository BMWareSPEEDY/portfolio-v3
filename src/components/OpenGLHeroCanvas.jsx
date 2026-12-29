import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import './motion-fx.css';

const VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = /* glsl */ `
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerStrength;
uniform float uScroll;

varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.82, -0.57, 0.57, 0.82);

  for (int i = 0; i < 3; i++) {
    value += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(11.7, 5.3);
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Palette anchored strictly to the portfolio design tokens
  vec3 bgDeep    = vec3(0.0314, 0.0510, 0.0902); // #080d17
  vec3 bgMid     = vec3(0.0784, 0.1294, 0.2392); // #14213d
  vec3 aeroSlate = vec3(0.1680, 0.2550, 0.4310); // volumetric anodized cobalt sheen
  vec3 inkMuted  = vec3(0.6039, 0.6667, 0.8118); // #9aaacf
  vec3 accent    = vec3(0.7020, 0.9490, 0.3098); // #b3f24f Signal Lime (rare!)

  // Scroll accelerates laminar flow and gently lifts strata
  float flowSpeed = uTime * 0.19 + uScroll * 1.45;
  float scrollLift = uScroll * 0.32;

  // Critically damped pointer wake deflects surrounding aero streamlines
  vec2 ptr = (uPointer - 0.5) * vec2(aspect, 1.0);
  vec2 toPtr = p - ptr;
  float distSq = dot(toPtr, toPtr);
  float wake = exp(-distSq * 3.6) * uPointerStrength;

  // Slight aerodynamic pitch angle across the wind-tunnel field
  vec2 q = vec2(
    p.x * 1.05 - flowSpeed * 0.52,
    p.y * 1.75 + scrollLift - p.x * 0.18
  );

  float n1 = fbm(q);
  float n2 = fbm(q * 1.55 + vec2(n1 * 0.82, -flowSpeed * 0.14));

  // Layered wind-tunnel aero strata & volumetric light ribbons
  float streamPhase =
    p.y * 4.1
    + n1 * 0.92
    + n2 * 0.34
    - p.x * 0.30
    + toPtr.y * wake * 0.46;

  float broadStrata = 0.5 + 0.5 * sin(streamPhase * 3.14159265);
  float fineRibbon = 0.5 + 0.5 * sin(streamPhase * 6.2831853 + n2 * 1.65);

  float ribbonPrimary = pow(smoothstep(0.14, 0.96, broadStrata), 2.1);
  float ribbonSpecular = pow(smoothstep(0.56, 0.995, fineRibbon), 3.4);

  // Asymmetric lighting: keep left column calm for poster typography, open cobalt-slate flow across mid-right
  float rightOpen = smoothstep(-0.22, 0.92, uv.x);
  float verticalWindow = smoothstep(0.02, 0.38, uv.y) * smoothstep(1.06, 0.22, uv.y);
  float aeroMask = (0.34 + 0.66 * rightOpen) * (0.28 + 0.72 * verticalWindow);

  vec3 col = mix(bgDeep, bgMid, aeroMask * (0.44 + 0.56 * ribbonPrimary));
  col += aeroSlate * ribbonSpecular * (0.14 + 0.28 * rightOpen) * verticalWindow;

  // Delicate wind-tunnel contour hairlines in muted slate ink
  float contourDist = abs(fract(streamPhase * 0.5) - 0.5);
  float contourLine = smoothstep(0.036, 0.0, contourDist);
  col += inkMuted * contourLine * 0.052 * (0.25 + 0.75 * rightOpen) * verticalWindow;

  // Subtle volumetric rim along the pointer wake
  col += aeroSlate * wake * 0.14 * smoothstep(0.0, 0.6, ribbonPrimary);

  // Single razor-thin #b3f24f telemetry filament edge — rides cleanly above the headline zone
  float filamentCamber =
    p.y
    - 0.165
    - 0.085 * sin(p.x * 1.35 - flowSpeed * 0.62)
    - 0.038 * (n1 - 0.5)
    + 0.052 * p.x
    - (ptr.y - p.y) * wake * 0.24
    + scrollLift * 0.42;

  float dFilament = abs(filamentCamber);
  float filamentCore = smoothstep(0.0038, 0.0007, dFilament);
  float filamentHalo = exp(-dFilament * 28.0) * 0.12;
  float filamentFade = smoothstep(0.14, 0.48, uv.x) * smoothstep(0.99, 0.76, uv.x);
  // Keep lower-left headline typography zone completely unobstructed
  float headlineQuiet = 1.0 - 0.88 * (1.0 - smoothstep(0.22, 0.72, uv.x)) * (1.0 - smoothstep(0.58, 0.80, uv.y));
  float filamentIntensity = (0.68 + 0.45 * wake) * headlineQuiet * (1.0 - smoothstep(0.18, 0.92, uScroll) * 0.85);

  col += accent * (filamentCore * 0.82 + filamentHalo) * filamentFade * filamentIntensity;

  // Seamless fade into --bg-deep at bottom and as user scrolls past the hero
  float bottomBlend = smoothstep(0.0, 0.22, uv.y);
  col = mix(bgDeep, col, bottomBlend);

  float scrollRecede = smoothstep(0.10, 0.98, uScroll);
  col = mix(col, bgDeep, scrollRecede * 0.88);

  // Delicate monochrome film grain to prevent 8-bit navy banding
  float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 97.0) - 0.5) * 0.017;
  col = max(col + grain, 0.0);

  gl_FragColor = vec4(col, 1.0);
}
`;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

export default function OpenGLHeroCanvas({ scrollProgress, className = '' }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollPropRef = useRef(scrollProgress);
  scrollPropRef.current = scrollProgress;

  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || webglFailed) return undefined;

    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
        depth: false,
        stencil: false,
      });
    } catch {
      setWebglFailed(true);
      return undefined;
    }

    const gl = renderer.getContext();
    if (!gl) {
      renderer.dispose();
      setWebglFailed(true);
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0.72, 0.72) },
      uPointerStrength: { value: 0 },
      uScroll: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width || window.innerWidth));
      const height = Math.max(1, Math.round(rect.height || window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width * dpr, height * dpr);
    };

    updateSize();

    // Pointer state (critically damped exponential smoothing — zero React re-renders)
    const pointerTarget = { x: 0.72, y: 0.72 };
    const pointerCurrent = { x: 0.72, y: 0.72 };
    let pointerStrengthTarget = 0;
    let pointerStrengthCurrent = 0;

    const onPointerMove = (event) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = clamp01((event.clientX - rect.left) / rect.width);
      const ny = clamp01(1 - (event.clientY - rect.top) / rect.height);
      pointerTarget.x = nx;
      pointerTarget.y = ny;
      pointerStrengthTarget = 1;
    };

    const onPointerLeave = () => {
      pointerStrengthTarget = 0;
    };

    // Internal scroll fallback when scrollProgress prop is not provided
    let internalScroll = 0;
    const computeInternalScroll = () => {
      const rect = stage.getBoundingClientRect();
      const height = Math.max(1, rect.height);
      internalScroll = clamp01(-rect.top / height);
    };
    computeInternalScroll();

    const onScroll = () => {
      if (!scrollPropRef.current || typeof scrollPropRef.current.get !== 'function') {
        computeInternalScroll();
      }
    };

    // Visibility & offscreen pause gating
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsed = 0;
    let disposed = false;

    const renderFrame = (timestamp) => {
      if (disposed) return;
      rafId = 0;

      if (!isVisible || !isTabVisible) return;

      const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0.016;
      lastTimestamp = timestamp;
      elapsed += dt;

      // Critically damped lerp toward pointer
      const pointerAlpha = 1 - Math.exp(-dt * 5.2);
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * pointerAlpha;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * pointerAlpha;

      const strengthRate = pointerStrengthTarget > pointerStrengthCurrent ? 4.0 : 1.8;
      const strengthAlpha = 1 - Math.exp(-dt * strengthRate);
      pointerStrengthCurrent += (pointerStrengthTarget - pointerStrengthCurrent) * strengthAlpha;

      const scrollVal =
        scrollPropRef.current && typeof scrollPropRef.current.get === 'function'
          ? clamp01(Number(scrollPropRef.current.get()) || 0)
          : internalScroll;

      uniforms.uTime.value = elapsed;
      uniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y);
      uniforms.uPointerStrength.value = pointerStrengthCurrent;
      uniforms.uScroll.value = scrollVal;

      renderer.render(scene, camera);

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (disposed || rafId || !isVisible || !isTabVisible) return;
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    // Draw an immediate first frame so initial paint is never blank
    renderer.render(scene, camera);
    startLoop();

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const onContextLost = (event) => {
      event.preventDefault();
      stopLoop();
      setWebglFailed(true);
    };

    let intersectionObserver;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry && entry.isIntersecting);
          if (isVisible && isTabVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(stage);
    }

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        updateSize();
        if (isVisible && isTabVisible && !disposed) {
          renderer.render(scene, camera);
        }
      });
      resizeObserver.observe(stage);
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateSize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    return () => {
      disposed = true;
      stopLoop();
      if (intersectionObserver) intersectionObserver.disconnect();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateSize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene.remove(quad);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [reducedMotion, webglFailed]);

  const useFallback = reducedMotion || webglFailed;

  return (
    <div
      ref={stageRef}
      className={`mfx-hero-stage ${className}`.trim()}
      aria-hidden="true"
      data-webgl-mode={useFallback ? 'static-fallback' : 'webgl'}
    >
      {useFallback ? (
        <div className="mfx-hero-fallback" />
      ) : (
        <canvas ref={canvasRef} className="mfx-hero-canvas" />
      )}
      <div className="mfx-hero-vignette" />
    </div>
  );
}
