import { useEffect, useRef } from 'react';

interface MistPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  alpha: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  kind: 'warm' | 'violet' | 'cyan' | 'pearl';
}

interface MistMote {
  x: number;
  y: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  wobbleAmp: number;
  warm: boolean;
}

const PALETTE: Record<MistPuff['kind'], [number, number, number]> = {
  warm: [250, 224, 176],
  violet: [208, 162, 242],
  cyan: [142, 228, 234],
  pearl: [236, 232, 246],
};

function createPuff(width: number, height: number, scatterAge = false): MistPuff {
  // Concentrate rising vapor along the waterline (y ≈ 50–60%), slightly denser around the fingertip touch
  const roll = Math.random();
  const spawnX =
    roll < 0.42
      ? width * (0.32 + Math.random() * 0.42) // fingertip & golden ripple zone
      : width * (Math.random() * 1.08 - 0.04); // full waterline width

  const spawnY = height * (0.505 + Math.random() * 0.085);

  const kind: MistPuff['kind'] =
    spawnX > width * 0.36 && spawnX < width * 0.68 && Math.random() < 0.55
      ? 'warm'
      : spawnX > width * 0.58
        ? Math.random() < 0.65
          ? 'violet'
          : 'pearl'
        : spawnX < width * 0.38
          ? Math.random() < 0.55
            ? 'cyan'
            : 'pearl'
          : 'pearl';

      const baseRadius = width * (0.085 + Math.random() * 0.095);
  const maxLife = 6.8 + Math.random() * 5.2;
  const life = scatterAge ? Math.random() * maxLife : 0;
  const riseSpeed = height * (0.02 + Math.random() * 0.02);

  return {
    x: spawnX,
    y: spawnY - (scatterAge ? (life / maxLife) * height * 0.24 : 0),
    vx: (Math.random() - 0.48) * width * 0.011,
    vy: -riseSpeed,
    radius: baseRadius,
    maxRadius: baseRadius * (1.45 + Math.random() * 0.4),
    life,
    maxLife,
    alpha: 0.045 + Math.random() * 0.045,
    wobbleAmp: width * (0.012 + Math.random() * 0.018),
    wobbleFreq: 0.55 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    kind,
  };
}

function createMote(width: number, height: number, scatter = false): MistMote {
  return {
    x: width * (0.06 + Math.random() * 0.88),
    y: scatter ? height * (0.28 + Math.random() * 0.34) : height * (0.52 + Math.random() * 0.06),
    vy: -(height * (0.018 + Math.random() * 0.024)),
    size: 0.9 + Math.random() * 1.6,
    alpha: 0.22 + Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2,
    wobbleAmp: 6 + Math.random() * 12,
    warm: Math.random() < 0.62,
  };
}

/**
 * Renders delicate, silky, rising nocturnal mist drifting organically off
 * the water surface on a standalone transparent canvas layer above the hero art.
 * Avoids any horizontal white stripe across the artwork while keeping smooth motion.
 */
export function WaterMistCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    let width = 380;
    let height = 380;
    let puffs: MistPuff[] = [];
    let motes: MistMote[] = [];

    const spriteCache = new Map<MistPuff['kind'], HTMLCanvasElement>();

    const buildSoftSprite = (kind: MistPuff['kind']) => {
      const size = 160;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return off;

      const [r, g, b] = PALETTE[kind];
      const cx = size / 2;
      const cy = size / 2;

      const lobes = [
        { dx: 0, dy: 0, rad: size * 0.44, a: 0.72 },
        { dx: -size * 0.16, dy: size * 0.05, rad: size * 0.31, a: 0.42 },
        { dx: size * 0.17, dy: -size * 0.04, rad: size * 0.3, a: 0.4 },
        { dx: size * 0.02, dy: -size * 0.14, rad: size * 0.25, a: 0.32 },
      ];

      for (const lobe of lobes) {
        const grad = octx.createRadialGradient(
          cx + lobe.dx,
          cy + lobe.dy,
          0,
          cx + lobe.dx,
          cy + lobe.dy,
          lobe.rad
        );
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${lobe.a})`);
        grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${lobe.a * 0.4})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(cx + lobe.dx, cy + lobe.dy, lobe.rad, 0, Math.PI * 2);
        octx.fill();
      }
      return off;
    };

    (['warm', 'violet', 'cyan', 'pearl'] as const).forEach((k) => {
      spriteCache.set(k, buildSoftSprite(k));
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(180, rect.width || 380);
      height = Math.max(180, rect.height || 380);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      puffs = Array.from({ length: 18 }, () => createPuff(width, height, true));
      motes = Array.from({ length: 14 }, () => createMote(width, height, true));
    };

    const drawFrame = (dt: number, elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Localized faint warm glow strictly around the fingertip contact (no full-width white band)
      const fingertipGlow = 0.06 + 0.03 * Math.sin(elapsedSec * 0.65);
      const spotGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.56,
        width * 0.02,
        width * 0.5,
        height * 0.54,
        width * 0.26
      );
      spotGrad.addColorStop(0, `rgba(248, 224, 176, ${fingertipGlow})`);
      spotGrad.addColorStop(0.55, `rgba(182, 198, 226, ${fingertipGlow * 0.35})`);
      spotGrad.addColorStop(1, 'rgba(16, 18, 42, 0)');
      ctx.fillStyle = spotGrad;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.55, width * 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Individual rising silky mist puffs
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (!prefersReducedMotion) {
          p.life += dt;
          if (p.life >= p.maxLife) {
            puffs[i] = createPuff(width, height, false);
            continue;
          }
          p.y += p.vy * dt;
          p.x += p.vx * dt;
        }

        const t = p.life / p.maxLife;
        const envelope = t < 0.22 ? t / 0.22 : t > 0.72 ? (1 - t) / 0.28 : 1;
        const opacity = p.alpha * envelope;
        if (opacity <= 0.003) continue;

        const r = p.radius + (p.maxRadius - p.radius) * t;
        const swayX = p.x + Math.sin(elapsedSec * p.wobbleFreq + p.phase) * p.wobbleAmp;
        const sprite = spriteCache.get(p.kind);
        if (!sprite) continue;

        const drawW = r * 2.25;
        const drawH = r * 1.55;
        ctx.globalAlpha = opacity;
        ctx.drawImage(sprite, swayX - drawW / 2, p.y - drawH / 2, drawW, drawH);
      }

      // Luminous fine moisture motes drifting lazily upward inside the mist
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!prefersReducedMotion) {
          m.y += m.vy * dt;
          if (m.y < height * 0.24) {
            motes[i] = createMote(width, height, false);
            continue;
          }
        }
        const heightFade = Math.max(0, Math.min(1, (m.y - height * 0.24) / (height * 0.14)));
        const waterFade = Math.max(0, Math.min(1, (height * 0.58 - m.y) / (height * 0.06)));
        const twinkle = 0.65 + 0.35 * Math.sin(elapsedSec * 1.8 + m.phase);
        const mx = m.x + Math.sin(elapsedSec * 0.9 + m.phase) * m.wobbleAmp;

        ctx.globalAlpha = m.alpha * heightFade * waterFade * twinkle;
        ctx.fillStyle = m.warm ? '#fae4b4' : '#c6eff4';
        ctx.beginPath();
        ctx.arc(mx, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    resize();
    drawFrame(0, 0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) drawFrame(0, 0);
    });
    resizeObserver.observe(canvas);

    if (!prefersReducedMotion) {
      const startTime = performance.now();
      const loop = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        const elapsed = (now - startTime) / 1000;
        drawFrame(dt, elapsed);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
