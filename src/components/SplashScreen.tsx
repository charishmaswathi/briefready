import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';

const ENTRY_DURATION_MS = 1120;
const SKIP_DURATION_MS = 420;

const WORDMARK_LETTERS: {
  char: string;
  lx: string;
  ly: string;
  lr: string;
  delay: number;
}[] = [
  { char: 'B', lx: '-24px', ly: '28px', lr: '-4deg', delay: 760 },
  { char: 'R', lx: '-17px', ly: '-22px', lr: '3deg', delay: 820 },
  { char: 'I', lx: '-11px', ly: '30px', lr: '-2deg', delay: 875 },
  { char: 'E', lx: '-5px', ly: '-20px', lr: '2deg', delay: 930 },
  { char: 'F', lx: '0px', ly: '24px', lr: '-2deg', delay: 985 },
  { char: 'R', lx: '5px', ly: '-26px', lr: '3deg', delay: 1040 },
  { char: 'E', lx: '11px', ly: '22px', lr: '-2deg', delay: 1095 },
  { char: 'A', lx: '17px', ly: '-20px', lr: '2deg', delay: 1150 },
  { char: 'D', lx: '22px', ly: '26px', lr: '-3deg', delay: 1205 },
  { char: 'Y', lx: '28px', ly: '-22px', lr: '4deg', delay: 1260 },
];

interface FieldParticle {
  // Base 3D anchor in normalized space (wrapped within frustum volume)
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  baseVx: number;
  baseVy: number;
  layer: 0 | 1 | 2; // 0: deep dust, 1: mid intelligent, 2: foreground bokeh
  size: number;
  alpha: number;
  color: string;
  energy: number;
  phase: number;
  // Last rendered screen coordinates for fluid micro-trails
  prevSx: number;
  prevSy: number;
  hasPrev: boolean;
  // Frozen start point captured at cinematic exit
  exitX: number;
  exitY: number;
  exitAngle: number;
  exitDist: number;
}

interface StructureNode {
  sx: number;
  sy: number;
  sz: number;
  tx: number;
  ty: number;
  tz: number;
  shell: 'outer' | 'inner' | 'ring' | 'core';
  size: number;
  color: string;
  delay: number;
}

interface Edge {
  a: number;
  b: number;
  shell: 'outer' | 'inner' | 'ring' | 'bridge';
}

interface Wave {
  x: number;
  y: number;
  born: number;
  duration: number;
  maxRadius: number;
  strength: number;
  isClick: boolean;
}

interface TrailSample {
  x: number;
  y: number;
  born: number;
}

interface AmbientBeam {
  yRatio: number;
  x: number;
  speed: number;
  length: number;
  color: string;
  alpha: number;
  angle: number;
  depth: number;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function easeInCubic(t: number): number {
  return t * t * t;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/**
 * Generates an authentic 3D multi-shell intelligence lattice:
 * - Outer icosahedron (12 vertices, 30 edges)
 * - Inner dual octahedron (6 vertices, 12 edges)
 * - Tilted equatorial architectural ring (12 vertices, 12 edges)
 * - Core singularity (1 vertex)
 */
function buildIntelligenceLattice(): { nodes: StructureNode[]; edges: Edge[] } {
  const nodes: StructureNode[] = [];
  const edges: Edge[] = [];

  const pushScattered = (
    tx: number,
    ty: number,
    tz: number,
    shell: StructureNode['shell'],
    size: number,
    color: string,
    delay: number
  ) => {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const dist = 1.55 + Math.random() * 1.35;
    nodes.push({
      sx: Math.sin(phi) * Math.cos(theta) * dist,
      sy: Math.cos(phi) * dist * 0.88,
      sz: Math.sin(phi) * Math.sin(theta) * dist * 0.75,
      tx,
      ty,
      tz,
      shell,
      size,
      color,
      delay,
    });
  };

  // 1. Outer icosahedron (normalized radius = 1.0)
  const phi = (1 + Math.sqrt(5)) / 2;
  const icoLen = Math.hypot(1, phi);
  const rawIco: [number, number, number][] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ];
  rawIco.forEach(([x, y, z], i) => {
    pushScattered(
      x / icoLen,
      y / icoLen,
      z / icoLen,
      'outer',
      i % 3 === 0 ? 2.6 : 2.1,
      i % 3 === 0 ? '#C7F36B' : '#F6F4EF',
      i * 42
    );
  });

  // Connect exact icosahedron edges (distance ~= 2 / icoLen)
  const edgeTarget = 2 / icoLen;
  for (let i = 0; i < 12; i++) {
    for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(
        nodes[i].tx - nodes[j].tx,
        nodes[i].ty - nodes[j].ty,
        nodes[i].tz - nodes[j].tz
      );
      if (Math.abs(d - edgeTarget) < 0.08) {
        edges.push({ a: i, b: j, shell: 'outer' });
      }
    }
  }

  // 2. Inner octahedron (radius = 0.52)
  const innerStart = nodes.length;
  const octR = 0.52;
  const rawOct: [number, number, number][] = [
    [octR, 0, 0], [-octR, 0, 0],
    [0, octR, 0], [0, -octR, 0],
    [0, 0, octR], [0, 0, -octR],
  ];
  rawOct.forEach(([x, y, z], i) => {
    pushScattered(x, y, z, 'inner', 2.0, i % 2 === 0 ? '#F6F4EF' : '#DCD8F5', 220 + i * 50);
  });
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      const a = nodes[innerStart + i];
      const b = nodes[innerStart + j];
      const d = Math.hypot(a.tx - b.tx, a.ty - b.ty, a.tz - b.tz);
      if (d < octR * 1.55) {
        edges.push({ a: innerStart + i, b: innerStart + j, shell: 'inner' });
      }
    }
  }

  // Subtle radial bridge spokes connecting inner octahedron to nearest outer icosahedron vertices
  for (let i = 0; i < 6; i++) {
    const iv = nodes[innerStart + i];
    let bestIdx = 0;
    let bestD = Infinity;
    for (let o = 0; o < 12; o++) {
      const ov = nodes[o];
      const d = Math.hypot(ov.tx - iv.tx, ov.ty - iv.ty, ov.tz - iv.tz);
      if (d < bestD) {
        bestD = d;
        bestIdx = o;
      }
    }
    edges.push({ a: innerStart + i, b: bestIdx, shell: 'bridge' });
  }

  // 3. Equatorial architectural ring (12 nodes, tilted slightly)
  const ringStart = nodes.length;
  const ringCount = 12;
  const ringR = 1.24;
  for (let i = 0; i < ringCount; i++) {
    const a = (Math.PI * 2 * i) / ringCount;
    const rx = Math.cos(a) * ringR;
    const ry = Math.sin(a) * ringR * 0.28;
    const rz = Math.sin(a) * ringR * 0.96;
    pushScattered(
      rx,
      ry,
      rz,
      'ring',
      i % 3 === 0 ? 2.1 : 1.4,
      i % 3 === 0 ? '#C7F36B' : '#F6F4EF',
      380 + i * 34
    );
    edges.push({
      a: ringStart + i,
      b: ringStart + ((i + 1) % ringCount),
      shell: 'ring',
    });
  }

  // 4. Central singularity core node
  pushScattered(0, 0, 0, 'core', 3.4, '#C7F36B', 540);

  return { nodes, edges };
}

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [exitMode, setExitMode] = useState<'none' | 'enter' | 'skip'>('none');
  const [logoAssembled, setLogoAssembled] = useState(false);

  const dismissedRef = useRef(false);
  const exitModeRef = useRef<'none' | 'enter' | 'skip'>('none');
  const exitStartRef = useRef(0);
  const logoAssembledRef = useRef(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contentParallaxRef = useRef<HTMLElement | null>(null);
  const wordmarkHaloRef = useRef<HTMLDivElement | null>(null);
  const wordmarkLayerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkDepthRef = useRef<HTMLSpanElement | null>(null);
  const wordmarkTextRef = useRef<HTMLHeadingElement | null>(null);
  const taglineLayerRef = useRef<HTMLDivElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const ctaMagnetRef = useRef<HTMLDivElement | null>(null);
  const ctaButtonRef = useRef<HTMLButtonElement | null>(null);
  const ctaInnerRef = useRef<HTMLSpanElement | null>(null);

  const triggerExit = useCallback((mode: 'enter' | 'skip') => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    exitModeRef.current = mode;
    exitStartRef.current = performance.now();
    setExitMode(mode);

    const duration = mode === 'enter' ? ENTRY_DURATION_MS : SKIP_DURATION_MS;
    window.setTimeout(() => {
      setVisible(false);
    }, duration);
  }, []);

  const handleEnter = useCallback(() => triggerExit('enter'), [triggerExit]);
  const handleSkip = useCallback(() => triggerExit('skip'), [triggerExit]);

  useEffect(() => {
    if (!visible) return;
    const sheenTimer = window.setTimeout(() => {
      logoAssembledRef.current = true;
      setLogoAssembled(true);
    }, 2150);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        triggerExit('skip');
      } else if (event.key === 'Enter' && event.target === document.body) {
        triggerExit('enter');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(sheenTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, triggerExit]);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 640;
    const lowCore =
      typeof navigator !== 'undefined' &&
      typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 640;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Smart adaptive particle budget: hundreds on desktop, battery-friendly on mobile
    const totalParticles = isMobile ? 115 : lowCore ? 170 : 250;
    const palette = ['#F6F4EF', '#F6F4EF', '#F6F4EF', '#C7F36B', '#DCD8F5'];
    const particles: FieldParticle[] = Array.from({ length: totalParticles }, (_, i) => {
      const r = i / totalParticles;
      const layer: 0 | 1 | 2 = r < 0.48 ? 0 : r < 0.86 ? 1 : 2;
      const z =
        layer === 0
          ? 1.45 + Math.random() * 1.4
          : layer === 1
            ? 0.25 + Math.random() * 1.15
            : -0.62 + Math.random() * 0.78;
      const speedScale = layer === 0 ? 0.14 : layer === 1 ? 0.26 : 0.34;
      const baseVx = (Math.random() - 0.5) * speedScale;
      const baseVy = (Math.random() - 0.5) * speedScale;
      const vz = (Math.random() - 0.5) * 0.0005;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        vx: baseVx,
        vy: baseVy,
        vz,
        baseVx,
        baseVy,
        layer,
        size:
          layer === 0
            ? 0.55 + Math.random() * 0.75
            : layer === 1
              ? 0.95 + Math.random() * 1.3
              : 1.55 + Math.random() * 1.65,
        alpha:
          layer === 0
            ? 0.12 + Math.random() * 0.18
            : layer === 1
              ? 0.22 + Math.random() * 0.32
              : 0.16 + Math.random() * 0.26,
        color:
          layer === 0
            ? i % 5 === 0
              ? '#DCD8F5'
              : '#F6F4EF'
            : palette[i % palette.length],
        energy: 0,
        phase: Math.random() * Math.PI * 2,
        prevSx: 0,
        prevSy: 0,
        hasPrev: false,
        exitX: 0,
        exitY: 0,
        exitAngle: 0,
        exitDist: 0,
      };
    });

    const { nodes: latticeNodes, edges: latticeEdges } = buildIntelligenceLattice();

    // Distant ambient volumetric light streaks
    const beams: AmbientBeam[] = [
      { yRatio: 0.18, x: -0.35, speed: 0.0018, length: 0.34, color: '199,243,107', alpha: 0.24, angle: -0.07, depth: 0.55 },
      { yRatio: 0.82, x: 1.25, speed: -0.0015, length: 0.3, color: '246,244,239', alpha: 0.16, angle: -0.06, depth: 0.4 },
      { yRatio: 0.5, x: -0.65, speed: 0.0012, length: 0.36, color: '199,243,107', alpha: 0.13, angle: 0.06, depth: 0.85 },
      { yRatio: 0.32, x: 1.4, speed: -0.0017, length: 0.24, color: '220,216,245', alpha: 0.18, angle: 0.04, depth: 1.05 },
    ];

    // Live interactive pointer state (no React re-renders)
    const pointer = {
      x: width * 0.5,
      y: height * 0.48,
      tx: width * 0.5,
      ty: height * 0.48,
      nx: 0,
      ny: 0,
      tnx: 0,
      tny: 0,
      intensity: 0,
      inside: false,
      isTouch: false,
      lastMove: 0,
      lastWake: 0,
      speed: 0,
    };

    const magnet = { x: 0, y: 0, tx: 0, ty: 0, ix: 0, iy: 0 };
    const trailSamples: TrailSample[] = [];
    const echoTrailSamples: TrailSample[] = [];
    const waves: Wave[] = [];
    let exitSnapshotTaken = false;

    const spawnWave = (
      wx: number,
      wy: number,
      now: number,
      isClick: boolean
    ) => {
      if (prefersReduced) return;
      waves.push({
        x: wx,
        y: wy,
        born: now,
        duration: isClick ? 1050 : 720,
        maxRadius: isClick
          ? Math.min(width, height) * 0.42 + 120
          : isMobile
            ? 125
            : 180,
        strength: isClick ? 1.0 : 0.45,
        isClick,
      });
      if (waves.length > 7) waves.shift();

      if (isClick) {
        const blastR = isMobile ? 210 : 310;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.layer === 0) continue;
          const dx = p.x - wx;
          const dy = p.y - wy;
          const d = Math.hypot(dx, dy);
          if (d > 2 && d < blastR) {
            const f = (1 - d / blastR) * 3.8 * (p.layer === 2 ? 1.2 : 0.9);
            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
            p.energy = Math.min(1, p.energy + (1 - d / blastR) * 0.95);
          }
        }
      }
    };

    const updatePointerTarget = (
      clientX: number,
      clientY: number,
      isTouch: boolean,
      now: number
    ) => {
      if (prefersReduced || exitModeRef.current !== 'none') return;

      const prevTx = pointer.tx;
      const prevTy = pointer.ty;
      const dist = pointer.inside ? Math.hypot(clientX - prevTx, clientY - prevTy) : 0;

      if (!pointer.inside) {
        pointer.x = clientX;
        pointer.y = clientY;
      }

      pointer.tx = clientX;
      pointer.ty = clientY;
      pointer.tnx = clamp((clientX / width - 0.5) * 2, -1, 1);
      pointer.tny = clamp((clientY / height - 0.5) * 2, -1, 1);
      pointer.inside = true;
      pointer.isTouch = isTouch;
      pointer.lastMove = now;
      pointer.speed = Math.min(48, pointer.speed * 0.35 + dist * 0.65);

      // Emit subtle wave distortion wakes along smooth fast movement
      if (dist > 14 && now - pointer.lastWake > 110) {
        spawnWave(clientX, clientY, now, false);
        pointer.lastWake = now;
      }
    };

    const isControlTarget = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest('button, a'));

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      updatePointerTarget(e.clientX, e.clientY, false, performance.now());
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      updatePointerTarget(e.clientX, e.clientY, false, now);
      if (!isControlTarget(e.target) && exitModeRef.current === 'none') {
        spawnWave(e.clientX, e.clientY, now, true);
      }
    };

    const onPointerLeave = () => {
      pointer.inside = false;
      pointer.tnx = 0;
      pointer.tny = 0;
      magnet.tx = 0;
      magnet.ty = 0;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      const now = performance.now();
      updatePointerTarget(t.clientX, t.clientY, true, now);
      if (!isControlTarget(e.target) && exitModeRef.current === 'none') {
        spawnWave(t.clientX, t.clientY, now, true);
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      updatePointerTarget(t.clientX, t.clientY, true, performance.now());
    };

    const onTouchEnd = () => {
      pointer.inside = false;
      pointer.isTouch = false;
      pointer.tnx = 0;
      pointer.tny = 0;
      magnet.tx = 0;
      magnet.ty = 0;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });

    const startTime = performance.now();
    let lastFrameTime = startTime;
    let rafId = 0;

    // Reusable projected vertex buffer
    const projectedNodes: {
      x: number;
      y: number;
      z: number;
      s: number;
      size: number;
      color: string;
      shell: StructureNode['shell'];
      lit: number;
      waveGlow: number;
    }[] = new Array(latticeNodes.length);

    const drawFrame = (now: number) => {
      const dtMs = Math.min(40, Math.max(8, now - lastFrameTime));
      const dtScale = dtMs / 16.667;
      lastFrameTime = now;

      const elapsed = prefersReduced ? 4800 : now - startTime;
      const tSec = elapsed / 1000;

      // Cinematic entry sequence progress (0..1)
      const isEntering = exitModeRef.current === 'enter';
      const entryElapsed = isEntering ? now - exitStartRef.current : 0;
      const entryP = isEntering ? clamp(entryElapsed / ENTRY_DURATION_MS, 0, 1) : 0;
      const gatherP = isEntering ? easeInCubic(clamp(entryElapsed / 680, 0, 1)) : 0;
      const pulseP = isEntering ? clamp((entryElapsed - 180) / 860, 0, 1) : 0;

      if (isEntering && !exitSnapshotTaken) {
        exitSnapshotTaken = true;
        const cx0 = width * 0.5;
        const cy0 = height * 0.48;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const sx = p.hasPrev ? p.prevSx : p.x;
          const sy = p.hasPrev ? p.prevSy : p.y;
          p.exitX = sx;
          p.exitY = sy;
          p.exitAngle = Math.atan2(sy - cy0, sx - cx0);
          p.exitDist = Math.hypot(sx - cx0, sy - cy0);
        }
      }

      const idleMs = pointer.lastMove === 0 ? 9999 : now - pointer.lastMove;
      const isIdle = !pointer.inside || idleMs > 1500;
      const targetIntensity =
        !prefersReduced && pointer.inside && idleMs < 1900 && !isEntering ? 1 : 0;
      pointer.intensity +=
        (targetIntensity - pointer.intensity) *
        (targetIntensity > pointer.intensity ? 0.14 : 0.035);
      pointer.speed *= Math.pow(0.92, dtScale);

      if (!prefersReduced && isIdle && !isEntering) {
        // Gentle autonomous spatial drift when idle so the world stays alive
        const ambX = Math.sin(tSec * 0.36) * 0.22;
        const ambY = Math.sin(tSec * 0.23) * 0.16;
        pointer.tnx += (ambX - pointer.tnx) * 0.025;
        pointer.tny += (ambY - pointer.tny) * 0.025;
      }

      // Critically smooth pointer interpolation (never snaps)
      pointer.x += (pointer.tx - pointer.x) * (1 - Math.pow(0.84, dtScale));
      pointer.y += (pointer.ty - pointer.y) * (1 - Math.pow(0.84, dtScale));
      pointer.nx += (pointer.tnx - pointer.nx) * (1 - Math.pow(0.935, dtScale));
      pointer.ny += (pointer.tny - pointer.ny) * (1 - Math.pow(0.935, dtScale));

      const px = pointer.nx;
      const py = pointer.ny;
      const cx = pointer.x;
      const cy = pointer.y;
      const activePower = pointer.intensity;

      // Append age-evaporating fluid cursor trail samples
      if (!prefersReduced && activePower > 0.06 && !isEntering) {
        const last = trailSamples[trailSamples.length - 1];
        if (!last || Math.hypot(cx - last.x, cy - last.y) > 2.2) {
          trailSamples.push({ x: cx, y: cy, born: now });
          if (trailSamples.length > 36) trailSamples.shift();
        }
        const ex = last ? last.x + (cx - last.x) * 0.45 : cx;
        const ey = last ? last.y + (cy - last.y) * 0.45 : cy;
        const lastEcho = echoTrailSamples[echoTrailSamples.length - 1];
        if (!lastEcho || Math.hypot(ex - lastEcho.x, ey - lastEcho.y) > 3) {
          echoTrailSamples.push({ x: ex, y: ey, born: now });
          if (echoTrailSamples.length > 26) echoTrailSamples.shift();
        }
      }
      // Prune expired samples cleanly so trail gracefully disappears when stopped
      while (trailSamples.length && now - trailSamples[0].born > 440) {
        trailSamples.shift();
      }
      while (echoTrailSamples.length && now - echoTrailSamples[0].born > 560) {
        echoTrailSamples.shift();
      }

      // Prune expired waves
      for (let i = waves.length - 1; i >= 0; i--) {
        if (now - waves[i].born > waves[i].duration) {
          waves.splice(i, 1);
        }
      }

      const centerX = width * 0.5;
      const centerY = height * 0.48;

      // ─── 1. Atmospheric midnight-navy lighting canvas ───
      const bgGrad = ctx.createRadialGradient(
        centerX + px * 48,
        centerY + py * 36,
        0,
        centerX,
        centerY,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, '#18253E');
      bgGrad.addColorStop(0.42, '#101828');
      bgGrad.addColorStop(0.78, '#17191F');
      bgGrad.addColorStop(1, '#090C12');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Ambient electric-lime core volume + entry ignition brightness
      const glowReveal = easeOutCubic(clamp((elapsed - 160) / 1500, 0, 1));
      const breath = prefersReduced ? 1 : 0.9 + Math.sin(tSec * 1.1) * 0.1;
      const coreBoost = isEntering ? Math.sin(clamp(pulseP * 1.35, 0, 1) * Math.PI) * 0.34 : 0;
      const coreRadius = Math.min(width, height) * (0.48 + gatherP * 0.12);
      const coreGlow = ctx.createRadialGradient(
        centerX + px * 26,
        centerY + py * 18,
        0,
        centerX + px * 12,
        centerY + py * 8,
        coreRadius
      );
      coreGlow.addColorStop(
        0,
        `rgba(199, 243, 107, ${(0.115 * glowReveal * breath + coreBoost).toFixed(3)})`
      );
      coreGlow.addColorStop(
        0.46,
        `rgba(220, 216, 245, ${(0.032 * glowReveal).toFixed(3)})`
      );
      coreGlow.addColorStop(1, 'rgba(16, 24, 40, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, width, height);

      // Soft movable key-light pool following cursor
      if (activePower > 0.02) {
        const keyLight = ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          isMobile ? 200 : 320
        );
        keyLight.addColorStop(0, `rgba(199, 243, 107, ${(0.1 * activePower).toFixed(3)})`);
        keyLight.addColorStop(0.38, `rgba(246, 244, 239, ${(0.035 * activePower).toFixed(3)})`);
        keyLight.addColorStop(1, 'rgba(16, 24, 40, 0)');
        ctx.fillStyle = keyLight;
        ctx.fillRect(0, 0, width, height);
      }

      // ─── 2. Distant volumetric ambient light beams ───
      const beamFade = easeOutCubic(clamp((elapsed - 260) / 900, 0, 1)) * (1 - gatherP * 0.85);
      if (beamFade > 0.01) {
        beams.forEach((b) => {
          if (!prefersReduced) {
            b.x += b.speed * dtScale;
            if (b.speed > 0 && b.x > 1.4) b.x = -0.4;
            if (b.speed < 0 && b.x < -0.4) b.x = 1.4;
          }
          const bx = width * b.x + px * 24 * b.depth;
          const by = height * b.yRatio + py * 18 * b.depth;
          const len = width * b.length;
          const dx = Math.cos(b.angle) * len;
          const dy = Math.sin(b.angle) * len;
          const g = ctx.createLinearGradient(
            bx - dx * 0.5,
            by - dy * 0.5,
            bx + dx * 0.5,
            by + dy * 0.5
          );
          g.addColorStop(0, `rgba(${b.color}, 0)`);
          g.addColorStop(0.5, `rgba(${b.color}, ${(b.alpha * beamFade).toFixed(3)})`);
          g.addColorStop(1, `rgba(${b.color}, 0)`);
          ctx.beginPath();
          ctx.moveTo(bx - dx * 0.5, by - dy * 0.5);
          ctx.lineTo(bx + dx * 0.5, by + dy * 0.5);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        });
      }

      // ─── 3. Distant 3D architectural meridian rings ───
      const ringAlpha =
        easeOutCubic(clamp((elapsed - 650) / 1400, 0, 1)) * (1 - gatherP * 0.72);
      const structureRadius =
        Math.min(width, height) * (isMobile ? 0.35 : 0.37) * (1 - gatherP * 0.78);

      if (ringAlpha > 0.015) {
        const ringDraw = (
          radiusScale: number,
          tiltX: number,
          tiltZ: number,
          color: string,
          alpha: number,
          ticks: boolean
        ) => {
          ctx.save();
          ctx.translate(centerX + px * 16 * radiusScale, centerY + py * 12 * radiusScale);
          ctx.rotate(tiltZ + px * 0.08);
          ctx.beginPath();
          const ry = structureRadius * radiusScale * Math.max(0.28, Math.abs(Math.cos(tiltX)));
          ctx.ellipse(0, 0, structureRadius * radiusScale, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = color;
          ctx.globalAlpha = alpha * ringAlpha;
          ctx.lineWidth = 0.75;
          ctx.stroke();

          if (ticks) {
            for (let k = 0; k < 12; k++) {
              const ang = (Math.PI * 2 * k) / 12 + tSec * 0.05;
              const tx0 = Math.cos(ang) * structureRadius * (radiusScale - 0.025);
              const ty0 = Math.sin(ang) * ry * 0.978;
              const tx1 = Math.cos(ang) * structureRadius * (radiusScale + 0.022);
              const ty1 = Math.sin(ang) * ry * 1.018;
              ctx.beginPath();
              ctx.moveTo(tx0, ty0);
              ctx.lineTo(tx1, ty1);
              ctx.strokeStyle = k % 3 === 0 ? '#C7F36B' : '#F6F4EF';
              ctx.globalAlpha = (k % 3 === 0 ? 0.34 : 0.14) * ringAlpha;
              ctx.lineWidth = k % 3 === 0 ? 1.1 : 0.65;
              ctx.stroke();
            }
          }
          ctx.restore();
        };

        ringDraw(1.42, 1.18 + py * 0.22, -0.26 + tSec * 0.02, '#F6F4EF', 0.08, true);
        ringDraw(1.68, 1.32 - py * 0.16, 0.32 - tSec * 0.015, '#C7F36B', 0.065, false);
        ctx.globalAlpha = 1;
      }

      // ─── 4. Layered 3D particle universe with gravitational path bending ───
      const netFade = easeOutCubic(clamp((elapsed - 80) / 1100, 0, 1));
      const fov = 3.0;
      const gravRadius = isMobile ? 155 : 225;
      const midNodes: { x: number; y: number; energy: number }[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let drawX = 0;
        let drawY = 0;
        let depthScale = fov / (fov + p.z);

        if (isEntering) {
          // Spiral gravitational collapse into the central light singularity
          const spiral = gatherP * (1.25 + p.layer * 0.45);
          const dist = p.exitDist * Math.pow(1 - gatherP, 1.55);
          const ang = p.exitAngle + spiral;
          drawX = centerX + Math.cos(ang) * dist;
          drawY = centerY + Math.sin(ang) * dist;
          depthScale *= 1 + gatherP * 0.55;
        } else {
          const parallaxMult = p.layer === 0 ? 16 : p.layer === 1 ? 34 : 62;
          const parX = px * -parallaxMult;
          const parY = py * -parallaxMult * 0.78;

          if (!prefersReduced) {
            // Natural slow 3D drift
            p.x += p.vx * dtScale;
            p.y += p.vy * dtScale;
            p.z += p.vz * dtScale;
            if (p.z < -0.62 || p.z > 2.85) p.vz *= -1;

            // Wrap softly around expanded edges
            if (p.x < -30) p.x = width + 30;
            if (p.x > width + 30) p.x = -30;
            if (p.y < -30) p.y = height + 30;
            if (p.y > height + 30) p.y = -30;

            // Smooth gravitational lensing & orbital path bending near cursor
            const approxX = p.x + parX;
            const approxY = p.y + parY;

            if (activePower > 0.03 && p.layer > 0) {
              const dx = cx - approxX;
              const dy = cy - approxY;
              const dist = Math.hypot(dx, dy);
              if (dist > 4 && dist < gravRadius) {
                const nx = dx / dist;
                const ny = dy / dist;
                const falloff = 1 - dist / gravRadius;
                const layerGain = p.layer === 2 ? 1.25 : 0.9;

                // Soft core repulsion prevents clumping; mid-zone bends orbit smoothly
                if (dist < 56) {
                  const rep = (1 - dist / 56) * 0.44 * activePower * layerGain;
                  p.vx -= nx * rep;
                  p.vy -= ny * rep;
                } else {
                  const pull = falloff * falloff * 0.24 * activePower * layerGain;
                  const swirl = falloff * 0.2 * activePower * layerGain;
                  p.vx += (nx * pull - ny * swirl) * dtScale;
                  p.vy += (ny * pull + nx * swirl) * dtScale;
                }
                p.energy = Math.min(1, p.energy + 0.065 * falloff * activePower);
              }
            }

            // Gentle recovery toward natural ambient flow
            p.vx += (p.baseVx - p.vx) * 0.036 * dtScale;
            p.vy += (p.baseVy - p.vy) * 0.036 * dtScale;
            p.energy *= Math.pow(0.955, dtScale);
          }

          drawX = p.x + parX;
          drawY = p.y + parY;

          // Subtle wave displacement when cursor/click waves wash across this particle
          for (let w = 0; w < waves.length; w++) {
            const wave = waves[w];
            const wp = (now - wave.born) / wave.duration;
            const front = wave.maxRadius * easeOutCubic(wp);
            const dx = drawX - wave.x;
            const dy = drawY - wave.y;
            const d = Math.hypot(dx, dy);
            const band = Math.abs(d - front);
            if (band < 42 && d > 1) {
              const amp = (1 - band / 42) * (1 - wp) * wave.strength * (p.layer === 0 ? 5 : 13);
              drawX += (dx / d) * amp;
              drawY += (dy / d) * amp;
              p.energy = Math.min(1, p.energy + (1 - band / 42) * (1 - wp) * 0.22);
            }
          }
        }

        // Draw delicate motion micro-streak for fast/energized particles
        if (!prefersReduced && p.hasPrev && (p.energy > 0.14 || isEntering)) {
          const moveD = Math.hypot(drawX - p.prevSx, drawY - p.prevSy);
          if (moveD > 1.2 && moveD < 60) {
            ctx.beginPath();
            ctx.moveTo(p.prevSx, p.prevSy);
            ctx.lineTo(drawX, drawY);
            ctx.strokeStyle = p.energy > 0.28 || isEntering ? '#C7F36B' : p.color;
            ctx.globalAlpha = clamp((p.energy * 0.34 + gatherP * 0.42) * netFade, 0, 0.72);
            ctx.lineWidth = Math.max(0.55, p.size * 0.55);
            ctx.stroke();
          }
        }

        const twinkle = prefersReduced
          ? 1
          : 0.82 + Math.sin(tSec * (1.2 + p.layer * 0.45) + p.phase) * 0.18;
        const rSize = p.size * (0.68 + depthScale * 0.42) + p.energy * 1.35 + gatherP * 0.8;
        const alphaOut =
          Math.min(
            0.96,
            (p.alpha * twinkle + p.energy * 0.48 + gatherP * 0.32) * netFade
          ) * (isEntering ? 1 - Math.max(0, entryP - 0.78) / 0.22 : 1);

        ctx.beginPath();
        ctx.arc(drawX, drawY, rSize, 0, Math.PI * 2);
        ctx.fillStyle = p.energy > 0.28 ? '#C7F36B' : p.color;
        ctx.globalAlpha = alphaOut;
        ctx.fill();

        // Soft halo bloom for foreground bokeh & energized nodes
        if ((p.layer === 2 && p.size > 2.2) || p.energy > 0.25) {
          ctx.beginPath();
          ctx.arc(drawX, drawY, rSize * 2.8, 0, Math.PI * 2);
          ctx.fillStyle = p.energy > 0.25 ? '#C7F36B' : p.color;
          ctx.globalAlpha = alphaOut * (p.energy > 0.25 ? 0.19 : 0.08);
          ctx.fill();
        }

        if (p.layer === 1 && midNodes.length < (isMobile ? 28 : 48) && !isEntering) {
          midNodes.push({ x: drawX, y: drawY, energy: p.energy });
        }

        p.prevSx = drawX;
        p.prevSy = drawY;
        p.hasPrev = true;
      }

      // Delicate mid-layer constellation links + cursor gravity filaments
      if (!isEntering) {
        const linkRange = isMobile ? 84 : 112;
        let cursorFilaments = 0;
        const maxFilaments = isMobile ? 6 : 10;

        for (let i = 0; i < midNodes.length; i++) {
          const a = midNodes[i];
          if (activePower > 0.05 && cursorFilaments < maxFilaments) {
            const dc = Math.hypot(cx - a.x, cy - a.y);
            const cr = isMobile ? 120 : 170;
            if (dc < cr) {
              cursorFilaments++;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(cx, cy);
              ctx.strokeStyle = '#C7F36B';
              ctx.globalAlpha = (1 - dc / cr) * 0.24 * activePower * netFade;
              ctx.lineWidth = 0.78;
              ctx.stroke();
            }
          }

          for (let j = i + 1; j < midNodes.length; j++) {
            const b = midNodes[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < linkRange) {
              const eMax = Math.max(a.energy, b.energy);
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = eMax > 0.22 ? '#C7F36B' : '#F6F4EF';
              ctx.globalAlpha = (1 - d / linkRange) * (0.055 + eMax * 0.14) * netFade;
              ctx.lineWidth = eMax > 0.22 ? 0.8 : 0.6;
              ctx.stroke();
            }
          }
        }
      }
      ctx.globalAlpha = 1;

      // ─── 5. Signature 3D Morphing Intelligence Lattice ───
      const structCenterX = centerX + px * 24;
      const structCenterY = centerY + py * 18;
      const rotY = prefersReduced ? 0.35 : tSec * 0.22 + px * 0.58;
      const rotX = prefersReduced ? -0.18 : -py * 0.52 + Math.sin(tSec * 0.42) * 0.12;
      const rotZ = prefersReduced ? 0.08 : tSec * 0.07;

      const cY = Math.cos(rotY);
      const sY = Math.sin(rotY);
      const cX = Math.cos(rotX);
      const sX = Math.sin(rotX);
      const cZ = Math.cos(rotZ);
      const sZ = Math.sin(rotZ);

      // Virtual 3D light direction driven by cursor position
      const lightLen = Math.hypot(px, py, 0.85);
      const lxDir = px / lightLen;
      const lyDir = py / lightLen;
      const lzDir = -0.85 / lightLen;

      const structReveal = easeOutCubic(clamp((elapsed - 680) / 1300, 0, 1));
      const fragFade =
        easeOutCubic(clamp(elapsed / 650, 0, 1)) * (1 - Math.max(0, entryP - 0.68) / 0.32);

      for (let i = 0; i < latticeNodes.length; i++) {
        const n = latticeNodes[i];
        const m = easeInOutQuart(clamp((elapsed - 320 - n.delay) / 1780, 0, 1));

        // Scattered raw constellation -> clean geometric intelligence structure
        let vx = n.sx + (n.tx - n.sx) * m;
        let vy = n.sy + (n.ty - n.sy) * m;
        let vz = n.sz + (n.tz - n.sz) * m;

        // Subtle organic living breath
        if (!prefersReduced) {
          const wob = 1 + Math.sin(tSec * 1.4 + i * 0.45) * 0.022;
          vx *= wob;
          vy *= wob;
          vz *= wob;
        }

        // Collapse tightly toward core during cinematic entry
        if (isEntering) {
          const pull = 1 - gatherP * 0.96;
          vx *= pull;
          vy *= pull;
          vz *= pull;
        }

        // 3D rotations: Z -> Y -> X
        const x1 = vx * cZ - vy * sZ;
        const y1 = vx * sZ + vy * cZ;
        const x2 = x1 * cY + vz * sY;
        const z2 = -x1 * sY + vz * cY;
        const y3 = y1 * cX - z2 * sX;
        const z3 = y1 * sX + z2 * cX;

        const persp = 3.2 / (3.2 + z3);
        let sx = structCenterX + x2 * structureRadius * persp;
        let sy = structCenterY + y3 * structureRadius * persp;

        // Directional Phong-style lighting dot product against vertex normal
        const nLen = Math.hypot(x2, y3, z3) || 1;
        const lit = clamp((x2 * lxDir + y3 * lyDir + z3 * lzDir) / nLen * 0.5 + 0.5, 0, 1);

        // React to cursor proximity and passing wave distortions
        let waveGlow = 0;
        if (!prefersReduced && !isEntering) {
          if (activePower > 0.03) {
            const dx = sx - cx;
            const dy = sy - cy;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < 165) {
              const push = (1 - d / 165) * 14 * activePower;
              sx += (dx / d) * push;
              sy += (dy / d) * push;
              waveGlow = Math.max(waveGlow, (1 - d / 165) * activePower);
            }
          }
          for (let w = 0; w < waves.length; w++) {
            const wave = waves[w];
            const wp = (now - wave.born) / wave.duration;
            const front = wave.maxRadius * easeOutCubic(wp);
            const dx = sx - wave.x;
            const dy = sy - wave.y;
            const d = Math.hypot(dx, dy);
            const band = Math.abs(d - front);
            if (band < 48 && d > 1) {
              const amp = (1 - band / 48) * (1 - wp) * wave.strength;
              sx += (dx / d) * amp * 12;
              sy += (dy / d) * amp * 12;
              waveGlow = Math.min(1, waveGlow + amp * 1.15);
            }
          }
        }

        projectedNodes[i] = {
          x: sx,
          y: sy,
          z: z3,
          s: persp,
          size: n.size * (0.72 + persp * 0.34),
          color: n.color,
          shell: n.shell,
          lit,
          waveGlow,
        };
      }

      // Draw structural edges with dynamic cursor lighting & traveling light pulses
      if (structReveal > 0.015 && fragFade > 0.01) {
        const edgeFade = structReveal * fragFade;
        for (let i = 0; i < latticeEdges.length; i++) {
          const e = latticeEdges[i];
          const a = projectedNodes[e.a];
          const b = projectedNodes[e.b];
          const avgLit = (a.lit + b.lit) * 0.5;
          const avgWave = Math.max(a.waveGlow, b.waveGlow);

          // Depth cueing: front edges brighter, rear edges gracefully recessed
          const depthFactor = clamp(1 - ((a.z + b.z) * 0.5 + 1.1) * 0.25, 0.25, 1);

          let baseColor = '246, 244, 239';
          let baseAlpha = 0.1;
          let lineW = 0.72;

          if (e.shell === 'outer') {
            baseColor = avgLit > 0.56 || avgWave > 0.2 ? '199, 243, 107' : '246, 244, 239';
            baseAlpha = 0.14 + avgLit * 0.16 + avgWave * 0.34;
            lineW = 0.8 + avgWave * 0.55;
          } else if (e.shell === 'ring') {
            baseColor = '199, 243, 107';
            baseAlpha = 0.14 + avgWave * 0.3;
            lineW = 0.78;
          } else if (e.shell === 'inner') {
            baseColor = avgWave > 0.25 ? '199, 243, 107' : '220, 216, 245';
            baseAlpha = 0.11 + avgLit * 0.1 + avgWave * 0.22;
            lineW = 0.68;
          } else {
            baseAlpha = 0.075 + avgWave * 0.18;
            lineW = 0.55;
          }

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${baseColor}, ${(baseAlpha * depthFactor * edgeFade).toFixed(3)})`;
          ctx.lineWidth = lineW;
          ctx.stroke();

          // Travelling electric-lime intelligence signal pulse along selected outer/ring edges
          if (!prefersReduced && (e.shell === 'outer' || e.shell === 'ring') && i % 4 === 0 && !isEntering) {
            const pPos = (tSec * 0.48 + i * 0.27) % 1;
            const pxLine = a.x + (b.x - a.x) * pPos;
            const pyLine = a.y + (b.y - a.y) * pPos;
            ctx.beginPath();
            ctx.arc(pxLine, pyLine, 1.55, 0, Math.PI * 2);
            ctx.fillStyle = '#C7F36B';
            ctx.globalAlpha = Math.sin(pPos * Math.PI) * 0.72 * edgeFade * depthFactor;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      // Draw crystal nodes sorted back-to-front visually via depth alpha & halo
      for (let i = 0; i < projectedNodes.length; i++) {
        const pt = projectedNodes[i];
        const depthAlpha = clamp(0.4 + (1 - (pt.z + 1.1) * 0.28) * 0.55, 0.24, 0.95);
        const nodeColor = pt.waveGlow > 0.22 ? '#C7F36B' : pt.color;
        const r = pt.size + pt.waveGlow * 1.45;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
        ctx.fillStyle = nodeColor;
        ctx.globalAlpha = Math.min(0.98, depthAlpha * fragFade + pt.waveGlow * 0.28);
        ctx.fill();

        if (pt.shell === 'core' || pt.waveGlow > 0.25 || pt.lit > 0.72) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r * (pt.shell === 'core' ? 4.2 : 2.6), 0, Math.PI * 2);
          ctx.fillStyle = nodeColor;
          ctx.globalAlpha = (pt.shell === 'core' ? 0.16 : 0.12) * fragFade;
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // ─── 6. Fluid evaporating cursor ribbons ───
      if (!prefersReduced && !isEntering) {
        if (echoTrailSamples.length > 2) {
          for (let i = 1; i < echoTrailSamples.length; i++) {
            const p0 = echoTrailSamples[i - 1];
            const p1 = echoTrailSamples[i];
            const age = (now - p1.born) / 560;
            if (age >= 1) continue;
            const life = Math.pow(1 - age, 1.7);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(220, 216, 245, ${(life * 0.22).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.5, life * 2.1);
            ctx.lineCap = 'round';
            ctx.stroke();
          }
        }

        if (trailSamples.length > 2) {
          const speedBoost = clamp(pointer.speed / 18, 0.7, 1.75);
          for (let i = 1; i < trailSamples.length; i++) {
            const p0 = trailSamples[i - 1];
            const p1 = trailSamples[i];
            const age = (now - p1.born) / 440;
            if (age >= 1) continue;
            const life = Math.pow(1 - age, 1.5);
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = `rgba(199, 243, 107, ${(life * 0.56).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.55, life * 3.2 * speedBoost);
            ctx.lineCap = 'round';
            ctx.stroke();
          }

          const head = trailSamples[trailSamples.length - 1];
          const headAge = (now - head.born) / 440;
          if (headAge < 1) {
            const hAlpha = (1 - headAge) * 0.52;
            const orb = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 19);
            orb.addColorStop(0, `rgba(199, 243, 107, ${hAlpha.toFixed(3)})`);
            orb.addColorStop(0.4, `rgba(199, 243, 107, ${(hAlpha * 0.28).toFixed(3)})`);
            orb.addColorStop(1, 'rgba(199, 243, 107, 0)');
            ctx.fillStyle = orb;
            ctx.beginPath();
            ctx.arc(head.x, head.y, 19, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // ─── 7. Cursor wake & click wave rings ───
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i];
        const wp = (now - w.born) / w.duration;
        const rad = 8 + w.maxRadius * easeOutCubic(wp);
        const fade = Math.pow(1 - wp, 1.75);

        ctx.beginPath();
        ctx.arc(w.x, w.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(199, 243, 107, ${(fade * (w.isClick ? 0.44 : 0.19)).toFixed(3)})`;
        ctx.lineWidth = w.isClick ? 1.35 * (1 - wp * 0.45) : 0.85;
        ctx.stroke();

        if (w.isClick && wp > 0.09) {
          const innerR = 6 + w.maxRadius * easeOutCubic(wp - 0.09) * 0.78;
          ctx.beginPath();
          ctx.arc(w.x, w.y, innerR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(246, 244, 239, ${(fade * 0.2).toFixed(3)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // ─── 8. Cinematic Entry Lime Light Pulse Finale ───
      if (isEntering && pulseP > 0) {
        const maxR = Math.hypot(width, height) * 0.68;
        const ePulse = easeOutCubic(pulseP);
        const ringRad = 18 + maxR * ePulse;
        const ringAlphaOut = Math.pow(1 - pulseP, 1.35);

        // Expanding soft atmospheric radial lime wash
        const flashGrad = ctx.createRadialGradient(
          centerX,
          centerY,
          Math.max(0, ringRad * 0.25),
          centerX,
          centerY,
          ringRad
        );
        flashGrad.addColorStop(0, `rgba(199, 243, 107, 0)`);
        flashGrad.addColorStop(0.62, `rgba(199, 243, 107, ${(ringAlphaOut * 0.22).toFixed(3)})`);
        flashGrad.addColorStop(0.86, `rgba(246, 244, 239, ${(ringAlphaOut * 0.28).toFixed(3)})`);
        flashGrad.addColorStop(1, `rgba(199, 243, 107, 0)`);
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, width, height);

        // Primary razor-crisp electric lime shockwave
        ctx.beginPath();
        ctx.arc(centerX, centerY, ringRad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(199, 243, 107, ${(ringAlphaOut * 0.82).toFixed(3)})`;
        ctx.lineWidth = 2.2 * (1 - ePulse * 0.55);
        ctx.stroke();

        // Trailing delicate warm-ivory harmonic ring
        if (pulseP > 0.1) {
          const t2 = easeOutCubic((pulseP - 0.1) / 0.9);
          ctx.beginPath();
          ctx.arc(centerX, centerY, 12 + maxR * 0.82 * t2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(246, 244, 239, ${(Math.pow(1 - t2, 1.6) * 0.42).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }

      // ─── 9. DOM 3D spatial planes, wordmark dynamic lighting & magnetic CTA ───
      if (!prefersReduced && exitModeRef.current === 'none') {
        if (contentParallaxRef.current) {
          contentParallaxRef.current.style.transform = `perspective(1200px) rotateX(${(-py * 4.5).toFixed(2)}deg) rotateY(${(px * 5.2).toFixed(2)}deg)`;
        }

        if (wordmarkLayerRef.current) {
          wordmarkLayerRef.current.style.transform = `translate3d(${(px * -13).toFixed(1)}px, ${(py * -9).toFixed(1)}px, 38px)`;
        }

        if (wordmarkDepthRef.current) {
          wordmarkDepthRef.current.style.setProperty('--wm-dx', `${(px * -5.5).toFixed(1)}px`);
          wordmarkDepthRef.current.style.setProperty('--wm-dy', `${(3 + py * -4.2).toFixed(1)}px`);
          wordmarkDepthRef.current.style.setProperty(
            '--wm-rim',
            (0.11 + activePower * 0.22).toFixed(3)
          );
        }

        if (taglineLayerRef.current) {
          taglineLayerRef.current.style.transform = `translate3d(${(px * -6).toFixed(1)}px, ${(py * -4.2).toFixed(1)}px, 18px)`;
        }

        if (wordmarkHaloRef.current) {
          const haloX = 50 + (activePower > 0.04 ? (cx / width - 0.5) * 76 : px * 24);
          const haloY = 50 + (activePower > 0.04 ? (cy / height - 0.5) * 64 : py * 18);
          wordmarkHaloRef.current.style.background = `radial-gradient(380px circle at ${haloX.toFixed(1)}% ${haloY.toFixed(1)}%, rgba(199, 243, 107, ${(0.14 + activePower * 0.1).toFixed(3)}), rgba(246, 244, 239, 0.045) 42%, rgba(16, 24, 40, 0) 74%)`;
        }

        if (wordmarkTextRef.current && logoAssembledRef.current) {
          const wmRect = wordmarkTextRef.current.getBoundingClientRect();
          const distWm = Math.hypot(
            cx - (wmRect.left + wmRect.width * 0.5),
            cy - (wmRect.top + wmRect.height * 0.5)
          );
          const proximity =
            activePower > 0.04
              ? clamp(1 - distWm / (Math.max(wmRect.width, 360) * 0.92), 0, 1)
              : 0;
          const idleSweep = ((Math.sin(tSec * 0.8) + 1) * 0.5) * 140 - 20;
          const cursorSweep = clamp(
            ((cx - wmRect.left) / Math.max(wmRect.width, 1)) * 100,
            -18,
            118
          );
          const blendPos =
            idleSweep * (1 - activePower * 0.88) + cursorSweep * (activePower * 0.88);
          wordmarkTextRef.current.style.setProperty('--wm-pos', `${blendPos.toFixed(1)}%`);
          wordmarkTextRef.current.style.setProperty(
            '--wm-glow',
            (0.11 + proximity * 0.36).toFixed(3)
          );
        }

        // Magnetic entry button attraction + surface sheen
        if (ctaWrapRef.current && ctaMagnetRef.current) {
          const rect = ctaWrapRef.current.getBoundingClientRect();
          const dx = cx - (rect.left + rect.width * 0.5);
          const dy = cy - (rect.top + rect.height * 0.5);
          const dist = Math.hypot(dx, dy);
          const magnetRange = isMobile ? 100 : 170;

          if (activePower > 0.04 && !pointer.isTouch && dist < magnetRange) {
            const strength = Math.pow(1 - dist / magnetRange, 1.35);
            magnet.tx = clamp(dx * strength * 0.28, -16, 16);
            magnet.ty = clamp(dy * strength * 0.32, -11, 11);
          } else {
            magnet.tx = 0;
            magnet.ty = 0;
          }

          magnet.x += (magnet.tx - magnet.x) * 0.14;
          magnet.y += (magnet.ty - magnet.y) * 0.14;
          magnet.ix += (magnet.tx * 0.34 - magnet.ix) * 0.16;
          magnet.iy += (magnet.ty * 0.34 - magnet.iy) * 0.16;

          ctaMagnetRef.current.style.transform = `translate3d(${magnet.x.toFixed(2)}px, ${magnet.y.toFixed(2)}px, 24px)`;
          if (ctaInnerRef.current) {
            ctaInnerRef.current.style.transform = `translate3d(${magnet.ix.toFixed(2)}px, ${magnet.iy.toFixed(2)}px, 0)`;
          }
          if (ctaButtonRef.current) {
            const bRect = ctaButtonRef.current.getBoundingClientRect();
            const relX = clamp(((cx - bRect.left) / Math.max(bRect.width, 1)) * 100, 0, 100);
            const relY = clamp(((cy - bRect.top) / Math.max(bRect.height, 1)) * 100, 0, 100);
            ctaButtonRef.current.style.setProperty('--btn-mx', `${relX.toFixed(1)}%`);
            ctaButtonRef.current.style.setProperty('--btn-my', `${relY.toFixed(1)}%`);
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [visible]);

  if (!visible) return null;

  const isEntering = exitMode === 'enter';
  const isSkipping = exitMode === 'skip';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="BriefReady interactive 3D introduction"
      className={`fixed inset-0 z-50 bg-[#101828] text-[#F6F4EF] overflow-hidden select-none ${
        isSkipping
          ? 'opacity-0 scale-[1.02] pointer-events-none transition-all duration-[420ms] ease-out'
          : isEntering
            ? 'opacity-0 pointer-events-none transition-opacity duration-[520ms] ease-out delay-[580ms]'
            : 'opacity-100'
      }`}
    >
      {/* Full-bleed living 3D canvas: volumetric particles, gravitational lensing, geodesic intelligence lattice & entry pulse */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Discreet top-right Skip Intro link */}
      <button
        type="button"
        onClick={handleSkip}
        className={`intro-fade-up absolute top-6 right-6 sm:top-8 sm:right-10 z-20 py-2 px-2 text-xs font-medium tracking-[0.08em] text-[#F6F4EF]/65 hover:text-[#F6F4EF] underline underline-offset-4 decoration-[#F6F4EF]/20 hover:decoration-[#C7F36B] transition-colors cursor-pointer whitespace-nowrap ${
          exitMode !== 'none' ? 'opacity-0 pointer-events-none transition-opacity duration-200' : ''
        }`}
        style={{ animationDelay: '450ms', touchAction: 'manipulation' }}
      >
        Skip Intro
      </button>

      {/* Multi-layer 3D perspective brand reveal */}
      <main
        ref={contentParallaxRef}
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 text-center will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          ref={wordmarkLayerRef}
          className={`relative will-change-transform ${isEntering ? 'splash-logo-exit' : ''}`}
        >
          {/* Cursor-tracked ambient electric-lime lighting halo behind the wordmark */}
          <div
            ref={wordmarkHaloRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-16 -inset-y-10 sm:-inset-x-32 sm:-inset-y-16 rounded-full blur-2xl opacity-90"
          />

          {/* Subtle parallax 3D depth extrusion outline */}
          <span
            ref={wordmarkDepthRef}
            aria-hidden="true"
            className={`splash-wordmark-depth pointer-events-none absolute inset-0 font-display text-[clamp(2.65rem,9vw,6.75rem)] font-medium leading-none tracking-[0.06em] sm:tracking-[0.09em] pl-[0.06em] sm:pl-[0.09em] whitespace-nowrap transition-opacity duration-700 ${
              logoAssembled ? 'opacity-100' : 'opacity-0'
            }`}
          >
            BRIEFREADY
          </span>

          {/* Razor-sharp BRIEFREADY editorial serif face with dynamic cursor lighting */}
          <h1
            ref={wordmarkTextRef}
            aria-label="BRIEFREADY"
            className={`relative font-display text-[clamp(2.65rem,9vw,6.75rem)] font-medium leading-none tracking-[0.06em] sm:tracking-[0.09em] pl-[0.06em] sm:pl-[0.09em] whitespace-nowrap ${
              logoAssembled ? 'splash-wordmark-interactive' : 'text-[#F6F4EF]'
            }`}
          >
            {logoAssembled
              ? 'BRIEFREADY'
              : WORDMARK_LETTERS.map((item, idx) => (
                  <span
                    key={`${item.char}-${idx}`}
                    className="splash-letter-assemble"
                    style={
                      {
                        animationDelay: `${item.delay}ms`,
                        '--lx': item.lx,
                        '--ly': item.ly,
                        '--lr': item.lr,
                      } as React.CSSProperties
                    }
                  >
                    {item.char}
                  </span>
                ))}
          </h1>
        </div>

        {/* Fine electric-lime drawing hairline */}
        <div
          className={`mt-6 w-full max-w-[260px] sm:max-w-[380px] h-[1px] bg-gradient-to-r from-transparent via-[#C7F36B] to-transparent intro-line-draw ${
            exitMode !== 'none' ? 'splash-meta-exit' : ''
          }`}
          style={{ animationDelay: '1320ms' }}
        />

        {/* Layered subtitle & editorial tagline */}
        <div
          ref={taglineLayerRef}
          className={`will-change-transform ${exitMode !== 'none' ? 'splash-meta-exit' : ''}`}
        >
          <p
            className="mt-5 font-mono text-[11px] sm:text-xs text-[#F6F4EF]/85 splash-tracking-reveal pl-[0.28em]"
            style={{ animationDelay: '1420ms' }}
          >
            THE CLARITY STUDIO
          </p>

          <p
            className="mt-9 sm:mt-11 font-display text-[clamp(1.35rem,2.8vw,2.15rem)] font-normal leading-snug tracking-[-0.015em] text-[#F6F4EF]/92 intro-fade-up"
            style={{ animationDelay: '1660ms' }}
          >
            Less guessing.{' '}
            <em className="italic font-normal text-[#C7F36B]">More building.</em>
          </p>
        </div>

        {/* Magnetic animated electric-lime entry button */}
        <div
          ref={ctaWrapRef}
          className={`intro-fade-up mt-10 sm:mt-12 ${exitMode !== 'none' ? 'splash-meta-exit pointer-events-none' : ''}`}
          style={{ animationDelay: '1900ms' }}
        >
          <div ref={ctaMagnetRef} className="inline-block will-change-transform">
            <div className="splash-cta-border">
              <button
                ref={ctaButtonRef}
                type="button"
                onClick={handleEnter}
                style={{ touchAction: 'manipulation' }}
                className="group relative overflow-hidden inline-flex items-center justify-center min-h-[52px] px-8 sm:px-10 py-3.5 text-xs sm:text-[13px] font-semibold tracking-[0.12em] bg-[#C7F36B] text-[#101828] hover:bg-[#d6f78c] active:scale-[0.985] transition-colors duration-200 rounded-[6.5px] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6F4EF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101828]"
              >
                <span
                  aria-hidden="true"
                  className="splash-cta-sheen pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />
                <span
                  ref={ctaInnerRef}
                  className="relative z-10 inline-flex items-center gap-3 will-change-transform"
                >
                  <span>ENTER BRIEFREADY</span>
                  <ArrowRight className="w-4 h-4 shrink-0 splash-arrow-nudge transition-transform duration-200 group-hover:translate-x-1" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
