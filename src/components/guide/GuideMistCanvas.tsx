import { useEffect, useRef } from 'react';

interface GuideMistCanvasProps {
  /** Intensifies light warmth & gentle mist movement subtly while the guide thinks or speaks. */
  active?: boolean;
}

interface DriftPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  life: number;
  maxLife: number;
  warm: boolean;
}

interface LightMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

function makePuff(w: number, h: number, scatter = false): DriftPuff {
  const fromWater = Math.random() < 0.72;
  const x = scatter ? Math.random() * w * 1.15 - w * 0.08 : -w * 0.22 + Math.random() * w * 1.1;
  const y = fromWater ? h * (0.48 + Math.random() * 0.42) : h * (0.14 + Math.random() * 0.36);
  const maxLife = 8 + Math.random() * 7;
  const warm = x > w * 0.35 && x < w * 0.85 && y > h * 0.25 && y < h * 0.7;

  return {
    x,
    y,
    vx: w * (0.012 + Math.random() * 0.018),
    vy: -(h * (0.004 + Math.random() * 0.012)),
    radius: w * (0.16 + Math.random() * 0.16),
    alpha: warm ? 0.16 + Math.random() * 0.12 : 0.12 + Math.random() * 0.1,
    phase: Math.random() * Math.PI * 2,
    life: scatter ? Math.random() * maxLife : 0,
    maxLife,
    warm,
  };
}

function makeMote(w: number, h: number, scatter = false): LightMote {
  return {
    x: w * (0.12 + Math.random() * 0.78),
    y: scatter ? h * (0.18 + Math.random() * 0.74) : h * (0.68 + Math.random() * 0.22),
    vx: (Math.random() - 0.5) * w * 0.012,
    vy: -(h * (0.012 + Math.random() * 0.018)),
    size: 0.9 + Math.random() * 1.8,
    alpha: 0.32 + Math.random() * 0.46,
    phase: Math.random() * Math.PI * 2,
  };
}

/**
 * Independent volumetric mist, drifting golden dusk motes, and subtle water
 * shimmer overlaid above the attached lakeside silhouette photograph.
 * Strictly zero distortion of the underlying image.
 */
export function GuideMistCanvas({ active = false }: GuideMistCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    let width = 420;
    let height = 560;
    let puffs: DriftPuff[] = [];
    let motes: LightMote[] = [];

    const createSprite = (r: number, g: number, b: number) => {
      const size = 160;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      if (!octx) return off;
      const c = size / 2;
      const lobes = [
        { dx: 0, dy: 0, rad: size * 0.45, a: 0.85 },
        { dx: -size * 0.18, dy: size * 0.04, rad: size * 0.32, a: 0.55 },
        { dx: size * 0.18, dy: -size * 0.04, rad: size * 0.3, a: 0.5 },
      ];
      for (const l of lobes) {
        const grad = octx.createRadialGradient(c + l.dx, c + l.dy, 0, c + l.dx, c + l.dy, l.rad);
        grad.addColorStop(0, `rgba(${r},${g},${b},${l.a})`);
        grad.addColorStop(0.45, `rgba(${r},${g},${b},${l.a * 0.42})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        octx.fillStyle = grad;
        octx.beginPath();
        octx.arc(c + l.dx, c + l.dy, l.rad, 0, Math.PI * 2);
        octx.fill();
      }
      return off;
    };

    const warmSprite = createSprite(248, 208, 146);
    const coolSprite = createSprite(188, 204, 224);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(200, rect.width || 420);
      height = Math.max(200, rect.height || 560);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      puffs = Array.from({ length: 24 }, () => makePuff(width, height, true));
      motes = Array.from({ length: 20 }, () => makeMote(width, height, true));
    };

    let glowMix = 0;

    const render = (dt: number, elapsed: number) => {
      ctx.clearRect(0, 0, width, height);
      const targetGlow = activeRef.current ? 1 : 0;
      glowMix += (targetGlow - glowMix) * Math.min(1, dt * 2.5);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      // Soft warm horizon pulse synced lightly with thinking/speaking presence
      const sunPulse = 0.16 + 0.06 * Math.sin(elapsed * 0.85) + 0.12 * glowMix;
      const sunGrad = ctx.createRadialGradient(
        width * 0.63,
        height * 0.46,
        width * 0.02,
        width * 0.63,
        height * 0.48,
        width * 0.48
      );
      sunGrad.addColorStop(0, `rgba(255, 222, 152, ${sunPulse})`);
      sunGrad.addColorStop(0.5, `rgba(232, 166, 98, ${sunPulse * 0.42})`);
      sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Gentle shimmering golden reflection bands dancing subtly across water
      for (let b = 0; b < 5; b++) {
        const y = height * (0.52 + b * 0.075);
        const shift = Math.sin(elapsed * (0.7 + b * 0.15) + b) * width * 0.022;
        const w = width * (0.14 + b * 0.025);
        const alpha = (0.09 + 0.06 * glowMix) * (0.65 + 0.35 * Math.sin(elapsed * 1.4 + b * 1.9));
        const g = ctx.createRadialGradient(width * 0.63 + shift, y, 0, width * 0.63 + shift, y, w);
        g.addColorStop(0, `rgba(255, 214, 134, ${alpha})`);
        g.addColorStop(1, 'rgba(255, 190, 96, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(width * 0.35, y - 8, width * 0.56, 16);
      }

      // Drifting misty layers across the lake & silhouette
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (!prefersReducedMotion) {
          p.life += dt;
          if (p.life >= p.maxLife || p.x > width * 1.25) {
            puffs[i] = makePuff(width, height, false);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        const t = p.life / p.maxLife;
        const env = t < 0.2 ? t / 0.2 : t > 0.72 ? (1 - t) / 0.28 : 1;
        const swayY = p.y + Math.sin(elapsed * 0.5 + p.phase) * 8;
        ctx.globalAlpha = p.alpha * env * (1 + glowMix * 0.25);
        const sprite = p.warm ? warmSprite : coolSprite;
        const dw = p.radius * 2.8;
        const dh = p.radius * 1.35;
        ctx.drawImage(sprite, p.x - dw / 2, swayY - dh / 2, dw, dh);
      }

      // Fine warm drifting dust motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!prefersReducedMotion) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.y < height * 0.14) {
            motes[i] = makeMote(width, height, false);
            continue;
          }
        }
        const fade = Math.max(0, Math.min(1, (m.y - height * 0.14) / (height * 0.16)));
        const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 1.6 + m.phase);
        ctx.globalAlpha = m.alpha * fade * twinkle * (1 + glowMix * 0.35);
        ctx.fillStyle = '#fae0ac';
        ctx.beginPath();
        ctx.arc(m.x + Math.sin(elapsed * 0.7 + m.phase) * 6, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    resize();
    render(0, 0);

    const observer = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion) render(0, 0);
    });
    observer.observe(canvas);

    if (!prefersReducedMotion) {
      const start = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        render(dt, (now - start) / 1000);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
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
