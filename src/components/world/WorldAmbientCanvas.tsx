import { useEffect, useRef } from 'react';

interface StarPoint {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  vx: number;
  vy: number;
  color: string;
}

const STAR_COLORS = [
  'rgba(243, 236, 255,', // pearlescent moonlight
  'rgba(229, 198, 133,', // soft gold
  'rgba(104, 224, 220,', // subtle turquoise
  'rgba(218, 152, 232,', // muted rose-violet
];

/**
 * Lightweight independent Canvas2D overlay drawing gently drifting stars and
 * soft luminous dust particles across Page 2 without touching or distorting
 * the underlying artwork.
 */
export function WorldAmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const starCount = Math.min(110, Math.max(48, Math.floor((width * height) / 14000)));
    const stars: StarPoint[] = Array.from({ length: starCount }, (_, i) => {
      const isMote = i % 4 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isMote ? 1.5 + Math.random() * 1.9 : 0.6 + Math.random() * 1.15,
        alpha: isMote ? 0.22 + Math.random() * 0.36 : 0.28 + Math.random() * 0.55,
        twinkleSpeed: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * (isMote ? 0.14 : 0.04),
        vy: isMote ? -(0.08 + Math.random() * 0.18) : (Math.random() - 0.5) * 0.03,
        color: STAR_COLORS[i % STAR_COLORS.length],
      };
    });

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        if (!prefersReduced) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < -8) s.x = width + 8;
          if (s.x > width + 8) s.x = -8;
          if (s.y < -8) s.y = height + 8;
          if (s.y > height + 8) s.y = -8;
        }
        const twinkle = 0.65 + 0.35 * Math.sin(timeSec * s.twinkleSpeed + s.phase);
        const a = Math.min(0.9, s.alpha * twinkle);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `${s.color} ${a.toFixed(3)})`;
        ctx.fill();

        if (s.r > 1.8) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3.8);
          glow.addColorStop(0, `${s.color} ${(a * 0.45).toFixed(3)})`);
          glow.addColorStop(1, `${s.color} 0)`);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.8, 0, Math.PI * 2);
          ctx.fillStyle = glow;
          ctx.fill();
        }
      }
    };

    drawFrame(0);

    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      drawFrame((now - start) * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
