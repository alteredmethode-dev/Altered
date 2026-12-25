import { type PointerEvent, useState } from 'react';

export interface PortalDoorConfig {
  id: 'mirror' | 'shadow' | 'imprint';
  title: string;
  doorImage: string;
  worldImage: string;
  accentHex: string;
  glowRgba: string;
  mistRgba: string;
  borderIdle: string;
  borderActive: string;
  innerEdgeColor: string;
  /** Optional gentle arch framing matching the generated doorway artwork. */
  isArched?: boolean;
  /** Optional short poetic one-line phrase displayed quietly beneath the title. */
  tagline?: string;
}

interface PortalDoor3DProps {
  door: PortalDoorConfig;
  isOpen: boolean;
  onToggle: (id: PortalDoorConfig['id']) => void;
  staggerIndex?: number;
  enterLabel?: string;
  onEnter?: () => void;
}

/**
 * Interactive 3D double-leaf portal door using real perspective rotation.
 * Closed state shows only the sculpted door surface and a subtle "Dotkni se"
 * invitation. Clicking or tapping swings both 3D leaves open to reveal the
 * living depth of the world behind them. Zero text descriptions inside.
 */
export function PortalDoor3D({
  door,
  isOpen,
  onToggle,
  staggerIndex = 0,
  enterLabel,
  onEnter,
}: PortalDoor3DProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const staggerDelay = `${(staggerIndex * 1.35).toFixed(2)}s`;

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({
      rx: -ny * (isOpen ? 2.5 : 5.2),
      ry: nx * (isOpen ? 2.5 : 5.2),
      gx: ((e.clientX - rect.left) / rect.width) * 100,
      gy: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  // Gentle depth shift inside the revealed realm
  const worldShiftX = tilt.active ? (tilt.ry * -1.4).toFixed(2) : '0';
  const worldShiftY = tilt.active ? (tilt.rx * 1.1).toFixed(2) : '0';
  const worldScale = isOpen ? (tilt.active ? 1.04 : 1.01) : 1.1;

  // Frame rounding harmonizes with the visual silhouette of each doorway
  const frameRadiusClass = door.isArched
    ? 'rounded-t-[132px] rounded-b-[4px] sm:rounded-t-[156px]'
    : 'rounded-[4px]';

  return (
    <div className="flex flex-col items-center">
      {/* 3D Perspective Stage */}
      <div
        className="relative w-full max-w-[340px]"
        style={{ perspective: '1450px' }}
      >
        <button
          type="button"
          onClick={() => onToggle(door.id)}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          aria-expanded={isOpen}
          aria-label={isOpen ? `Zavřít dveře ${door.title}` : `Otevřít dveře ${door.title}`}
          className={`group relative block aspect-[3/4] w-full cursor-pointer border ${
            isOpen ? door.borderActive : door.borderIdle
          } ${frameRadiusClass} bg-[#060716] p-0 text-left outline-none transition-[border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:ring-2 focus-visible:ring-[#dfc184]/85 focus-visible:ring-offset-4 focus-visible:ring-offset-[#08091b]`}
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
            transition: tilt.active
              ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease, box-shadow 500ms ease'
              : 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms ease, box-shadow 500ms ease',
            boxShadow: isOpen
              ? `0 28px 72px rgba(2, 3, 12, 0.85), 0 0 42px ${door.glowRgba}`
              : tilt.active
              ? `0 26px 64px rgba(2, 3, 12, 0.82), 0 0 28px ${door.glowRgba}`
              : '0 20px 54px rgba(2, 3, 12, 0.72)',
          }}
        >
          {/* Inner recessed portal cavity containing the revealed world */}
          <div className={`relative h-full w-full overflow-hidden ${frameRadiusClass}`}>
            {/* WORLD BEYOND: revealed seamlessly as the 3D doors swing open */}
            <div
              className="absolute inset-0 will-change-transform motion-reduce:transform-none"
              style={{
                transform: `translate3d(${worldShiftX}px, ${worldShiftY}px, 0) scale(${worldScale})`,
                opacity: isOpen ? 1 : 0.16,
                filter: isOpen ? 'brightness(1) saturate(1.04)' : 'brightness(0.42)',
                transition:
                  'transform 1250ms cubic-bezier(0.22, 1, 0.36, 1), opacity 900ms ease, filter 1000ms ease',
              }}
            >
              <img
                src={door.worldImage}
                alt={door.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center select-none"
                draggable={false}
              />
            </div>

            {/* Living atmospheric mist drifting inside the open world */}
            <div
              aria-hidden="true"
              className="portal-inner-mist pointer-events-none absolute -inset-6"
              style={{
                opacity: isOpen ? 0.42 : 0,
                background: `radial-gradient(ellipse 68% 48% at 50% 62%, ${door.mistRgba} 0%, transparent 72%)`,
                mixBlendMode: 'screen',
                transition: 'opacity 900ms ease',
              }}
            />

            {/* Soft deep interior vignette anchoring the doorway frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                boxShadow: 'inset 0 0 46px rgba(3, 4, 14, 0.85)',
              }}
            />

            {/* Brief luminous threshold wave right as the doors swing open */}
            {isOpen && (
              <div
                aria-hidden="true"
                className="portal-threshold-flash pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${door.glowRgba} 0%, transparent 68%)`,
                  mixBlendMode: 'screen',
                }}
              />
            )}
          </div>

          {/* 3D DOUBLE-LEAF SWINGING DOORS (left & right hinged panels) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden ${frameRadiusClass}`}
            style={{
              perspective: '1250px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* LEFT 3D LEAF */}
            <div
              className="absolute inset-y-0 left-0 w-1/2 overflow-hidden will-change-transform motion-reduce:transition-opacity"
              style={{
                transformOrigin: 'left center',
                transform: isOpen
                  ? 'translateZ(10px) rotateY(-108deg)'
                  : tilt.active
                  ? 'translateZ(4px) rotateY(-4deg)'
                  : 'translateZ(2px) rotateY(0deg)',
                opacity: isOpen ? 0.14 : 1,
                transition:
                  'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 950ms cubic-bezier(0.22, 1, 0.36, 1) 220ms',
                boxShadow: isOpen ? 'none' : 'inset -10px 0 22px rgba(2, 3, 10, 0.58)',
                borderRight: `1px solid ${door.innerEdgeColor}`,
                backfaceVisibility: 'hidden',
              }}
            >
              <img
                src={door.doorImage}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute top-0 left-0 h-full w-[200%] max-w-none object-cover object-center select-none"
              />
              {/* Specular cursor sheen across the sculpted stone/bronze leaf */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active && !isOpen ? 0.32 : 0,
                  background: `radial-gradient(circle 220px at ${Math.min(
                    200,
                    tilt.gx * 2
                  )}% ${tilt.gy}%, rgba(255, 244, 218, 0.28) 0%, transparent 70%)`,
                  mixBlendMode: 'screen',
                }}
              />
            </div>

            {/* RIGHT 3D LEAF */}
            <div
              className="absolute inset-y-0 right-0 w-1/2 overflow-hidden will-change-transform motion-reduce:transition-opacity"
              style={{
                transformOrigin: 'right center',
                transform: isOpen
                  ? 'translateZ(10px) rotateY(108deg)'
                  : tilt.active
                  ? 'translateZ(4px) rotateY(4deg)'
                  : 'translateZ(2px) rotateY(0deg)',
                opacity: isOpen ? 0.14 : 1,
                transition:
                  'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 950ms cubic-bezier(0.22, 1, 0.36, 1) 220ms',
                boxShadow: isOpen ? 'none' : 'inset 10px 0 22px rgba(2, 3, 10, 0.58)',
                borderLeft: `1px solid ${door.innerEdgeColor}`,
                backfaceVisibility: 'hidden',
              }}
            >
              <img
                src={door.doorImage}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="absolute top-0 -left-full h-full w-[200%] max-w-none object-cover object-center select-none"
              />
              {/* Specular cursor sheen */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.active && !isOpen ? 0.32 : 0,
                  background: `radial-gradient(circle 220px at ${(tilt.gx - 50) * 2}% ${
                    tilt.gy
                  }%, rgba(255, 244, 218, 0.28) 0%, transparent 70%)`,
                  mixBlendMode: 'screen',
                }}
              />
            </div>

            {/* Subtle luminous center seam hinting the world waiting behind the closed doors */}
            <div
              className={`portal-seam-pulse absolute inset-y-[6%] left-1/2 w-[3px] -translate-x-1/2 rounded-full transition-opacity duration-500 ${
                isOpen ? '!opacity-0' : ''
              }`}
              style={{
                background: `linear-gradient(180deg, transparent 0%, ${door.accentHex} 25%, #fff6e0 50%, ${door.accentHex} 75%, transparent 100%)`,
                boxShadow: `0 0 18px ${door.glowRgba}`,
              }}
            />

            {/* Subtle delicate "Dotkni se" invitation directly on the closed door surface */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-[11%] flex flex-col items-center justify-center gap-1.5 transition-all duration-500"
              style={{
                opacity: isOpen ? 0 : 1,
                transform: isOpen ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
              }}
            >
              <span
                className="h-px w-8 opacity-65 transition-all duration-300 group-hover:w-12 group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, transparent, ${door.accentHex}, transparent)`,
                }}
              />
              <span
                className="portal-touch-float font-sans text-[0.72rem] font-normal tracking-[0.2em] text-[#f5efe2] transition-colors duration-300 group-hover:text-white"
                style={{
                  textShadow: `0 1px 10px rgba(4, 5, 16, 0.95), 0 0 18px ${door.glowRgba}`,
                }}
              >
                Dotkni se
              </span>
            </div>
          </div>

          {/* Subtle ambient base glow hovering beneath the frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-4 -bottom-4 h-10 rounded-full blur-2xl transition-opacity duration-700"
            style={{
              opacity: isOpen ? 0.65 : tilt.active ? 0.45 : 0.22,
              background: door.glowRgba,
            }}
          />
        </button>

        {/* Optional threshold entry button revealed strictly when door is open (sibling, never nested) */}
        {isOpen && onEnter && (
          <div className="pointer-events-none absolute inset-x-0 bottom-[8%] z-20 flex justify-center px-4">
            <button
              type="button"
              onClick={onEnter}
              className="pointer-events-auto inline-flex min-h-[42px] items-center justify-center rounded-[2px] border border-[#f5f0e6]/45 bg-[#090c20]/78 px-7 py-2 font-sans text-[0.74rem] font-medium tracking-[0.22em] text-[#f6f1e7] backdrop-blur-md transition-all duration-300 hover:border-[#f5f0e6]/90 hover:bg-[#131a34]/90 cursor-pointer"
              style={{
                boxShadow: `0 10px 30px rgba(3, 4, 14, 0.72), 0 0 22px ${door.glowRgba}`,
              }}
            >
              {enterLabel || 'VSTOUPIT'}
            </button>
          </div>
        )}
      </div>

      {/* Title and softly animated poetic phrase beneath each door */}
      <h3
        className="mt-6 text-center font-display text-[1.45rem] sm:text-[1.6rem] font-normal tracking-[0.18em] text-[#f5f0e6] transition-colors duration-300"
        style={{
          textShadow: isOpen ? `0 0 24px ${door.glowRgba}` : `0 0 12px ${door.mistRgba}`,
        }}
      >
        {door.title}
      </h3>
      {door.tagline && (
        <div
          className="portal-tagline-float mt-2 flex flex-col items-center gap-2 will-change-transform"
          style={{ animationDelay: staggerDelay }}
        >
          <span
            aria-hidden="true"
            className="portal-accent-rule h-px w-14 rounded-full"
            style={{
              animationDelay: staggerDelay,
              background: `linear-gradient(90deg, transparent, ${door.accentHex}, #f4efe6, ${door.accentHex}, transparent)`,
              boxShadow: `0 0 10px ${door.glowRgba}`,
            }}
          />
          <p
            className="portal-tagline-shimmer max-w-[295px] text-center font-display text-[1.1rem] sm:text-[1.16rem] italic leading-relaxed tracking-[0.025em]"
            style={{
              animationDelay: staggerDelay,
              backgroundImage: `linear-gradient(105deg, ${door.accentHex} 0%, ${door.accentHex} 34%, #f8f2e7 50%, ${door.accentHex} 66%, ${door.accentHex} 100%)`,
              filter: `drop-shadow(0 0 10px ${door.glowRgba})`,
            }}
          >
            {door.tagline}
          </p>
        </div>
      )}
    </div>
  );
}
