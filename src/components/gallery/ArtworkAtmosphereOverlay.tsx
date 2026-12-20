import type { ArtworkAnimationType } from '../../types/app';

interface ArtworkAtmosphereOverlayProps {
  type: ArtworkAnimationType;
  seed?: number;
}

/**
 * Pure compositor-only atmospheric overlays placed strictly ABOVE each rigid,
 * undistorted artwork frame. Animates rain, mist, light glints, leaves, dust
 * particles, water shimmer, or drifting shadows without warping image pixels.
 */
export function ArtworkAtmosphereOverlay({ type, seed = 1 }: ArtworkAtmosphereOverlayProps) {
  if (type === 'rain') {
    const drops = Array.from({ length: 16 }, (_, i) => ({
      left: `${6 + ((i * 23 + seed * 7) % 88)}%`,
      delay: `${((i * 0.37) % 2.6).toFixed(2)}s`,
      duration: `${(1.8 + (i % 4) * 0.32).toFixed(2)}s`,
      height: `${18 + (i % 3) * 10}px`,
    }));

    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {drops.map((d, idx) => (
          <span
            key={idx}
            className="gal-rain absolute top-0 block w-px bg-gradient-to-b from-transparent via-[#9be7e5]/55 to-transparent"
            style={{
              left: d.left,
              height: d.height,
              animationDelay: d.delay,
              animationDuration: d.duration,
            }}
          />
        ))}
      </div>
    );
  }

  if (type === 'mist') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="gal-mist absolute -left-[18%] bottom-[-12%] h-[58%] w-[136%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(164, 118, 224, 0.20) 0%, rgba(46, 196, 190, 0.12) 48%, transparent 74%)',
            mixBlendMode: 'screen',
          }}
        />
        <div
          className="gal-mist absolute -right-[14%] top-[18%] h-[44%] w-[90%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(229, 198, 133, 0.12) 0%, transparent 72%)',
            animationDelay: '4s',
            mixBlendMode: 'screen',
          }}
        />
      </div>
    );
  }

  if (type === 'glints') {
    const glints = [
      { left: '22%', top: '34%', size: 84, color: 'rgba(240, 212, 148, 0.24)', delay: '0s' },
      { left: '68%', top: '42%', size: 96, color: 'rgba(84, 224, 218, 0.22)', delay: '1.8s' },
      { left: '48%', top: '62%', size: 78, color: 'rgba(196, 132, 232, 0.20)', delay: '3.2s' },
    ];
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {glints.map((g, idx) => (
          <span
            key={idx}
            className="gal-glint absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: g.left,
              top: g.top,
              width: g.size,
              height: g.size,
              background: `radial-gradient(circle, ${g.color} 0%, transparent 72%)`,
              animationDelay: g.delay,
              mixBlendMode: 'screen',
            }}
          />
        ))}
      </div>
    );
  }

  if (type === 'leaves') {
    const leaves = Array.from({ length: 7 }, (_, i) => ({
      left: `${12 + ((i * 19 + seed * 9) % 76)}%`,
      top: `${(i * 11) % 34}%`,
      delay: `${(i * 1.4).toFixed(2)}s`,
      color: i % 2 === 0 ? 'rgba(229, 198, 133, 0.56)' : 'rgba(132, 218, 214, 0.44)',
    }));
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {leaves.map((l, idx) => (
          <span
            key={idx}
            className="gal-leaf absolute block h-1.5 w-3 rounded-full"
            style={{
              left: l.left,
              top: l.top,
              backgroundColor: l.color,
              animationDelay: l.delay,
            }}
          />
        ))}
      </div>
    );
  }

  if (type === 'water') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="gal-water absolute bottom-[18%] left-[14%] h-[10%] w-[72%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(104, 224, 220, 0.28) 0%, rgba(229, 198, 133, 0.14) 50%, transparent 78%)',
            mixBlendMode: 'screen',
          }}
        />
        <div
          className="gal-water absolute bottom-[30%] left-[22%] h-[6%] w-[56%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(242, 218, 160, 0.22) 0%, transparent 75%)',
            animationDelay: '2.4s',
            mixBlendMode: 'screen',
          }}
        />
      </div>
    );
  }

  if (type === 'shadows') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="gal-shadow absolute inset-y-0 left-[-10%] w-[46%]"
          style={{
            background:
              'linear-gradient(90deg, rgba(6, 7, 20, 0.42) 0%, rgba(16, 14, 38, 0.14) 55%, transparent 100%)',
          }}
        />
        <div
          className="gal-glint absolute left-[50%] top-[44%] h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(229, 198, 133, 0.14) 0%, transparent 72%)',
            mixBlendMode: 'screen',
          }}
        />
      </div>
    );
  }

  // Default: floating gentle dust particles
  const motes = Array.from({ length: 12 }, (_, i) => ({
    left: `${10 + ((i * 21 + seed * 11) % 80)}%`,
    top: `${26 + ((i * 17 + seed * 5) % 62)}%`,
    size: i % 3 === 0 ? 3.5 : 2.2,
    delay: `${((i * 0.65) % 6.2).toFixed(2)}s`,
    color: i % 2 === 0 ? '#f0d79e' : '#7ae2dd',
  }));
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {motes.map((m, idx) => (
        <span
          key={idx}
          className="gal-particle absolute block rounded-full"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            backgroundColor: m.color,
            boxShadow: `0 0 8px ${m.color}`,
            animationDelay: m.delay,
          }}
        />
      ))}
    </div>
  );
}
