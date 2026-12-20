import { type PointerEvent, useState } from 'react';
import { GuideMistCanvas } from './GuideMistCanvas';

const LAKESIDE_SCENE_URL = '/assets/aistudio/file_0000000098c88243bc1c59d6096eb525_1572812e.png';
const SILHOUETTE_FIGURE_URL =
  '/assets/aistudio/file_00000000650c81f49039c20eeb20bb76_2_f1c3d6e8.jpg';

interface GuidePortalAvatarProps {
  /** True while the guide is thinking or speaking aloud, softly brightening mist & aura. */
  isActive?: boolean;
  /** True specifically while synthesized voice audio is playing aloud. */
  isSpeaking?: boolean;
}

/**
 * Displays the talking ALTERED avatar framed in a 4:3 panel matching the
 * selected gallery artwork next to it. Features the misty lakeside backdrop
 * with drifting mist and the backlit silhouette facing toward the viewer,
 * moving only via rigid, non-deforming micro-breathing & soft light pulses.
 */
export function GuidePortalAvatar({
  isActive = false,
  isSpeaking = false,
}: GuidePortalAvatarProps) {
  const [pointer, setPointer] = useState({ x: 0, y: 0, inside: false });

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setPointer({
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
      inside: true,
    });
  };

  const handleLeave = () => {
    setPointer({ x: 0, y: 0, inside: false });
  };

  const bgX = pointer.inside ? (-pointer.x * 5).toFixed(2) : '0';
  const bgY = pointer.inside ? (-pointer.y * 3.5).toFixed(2) : '0';
  const bgScale = pointer.inside ? '1.045' : '1.015';

  const figX = pointer.inside ? (pointer.x * 4).toFixed(2) : '0';
  const figY = pointer.inside ? (pointer.y * 2.5).toFixed(2) : '0';

  const fxX = pointer.inside ? (pointer.x * 8).toFixed(2) : '0';
  const fxY = pointer.inside ? (pointer.y * 5).toFixed(2) : '0';

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0b20]"
    >
      {/* Layer 1: Rigid undistorted misty lakeside backdrop */}
      <div
        className="absolute inset-0 will-change-transform motion-reduce:transform-none"
        style={{
          transform: `translate3d(${bgX}px, ${bgY}px, 0) scale(${bgScale})`,
          transition: pointer.inside
            ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <img
          src={LAKESIDE_SCENE_URL}
          alt="Mlžná krajina u vody se zlatým světlem"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-[50%_58%]"
        />
      </div>

      {/* Layer 2: Soft breathing backlit light behind the centered avatar figure */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-[48%] h-[78%] w-[56%] -translate-x-1/2 -translate-y-1/2 rounded-full ${
          isSpeaking ? 'guide-avatar-speak-aura' : 'transition-opacity duration-700'
        }`}
        style={{
          opacity: isSpeaking ? undefined : isActive ? 0.56 : 0.32,
          background:
            'radial-gradient(ellipse at center, rgba(255, 208, 120, 0.52) 0%, rgba(235, 160, 74, 0.22) 45%, transparent 74%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Layer 3: Forward-facing backlit silhouette blended softly into the lakeside light */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[96%] items-end justify-center will-change-transform motion-reduce:transform-none"
        style={{
          transform: `translate3d(${figX}px, ${figY}px, 0)`,
          transition: pointer.inside
            ? 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className="guide-avatar-breathe relative h-full w-[76%] max-w-[380px] origin-bottom overflow-hidden"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 82% at 50% 42%, black 34%, rgba(0,0,0,0.82) 56%, transparent 86%)',
            maskImage:
              'radial-gradient(ellipse 68% 82% at 50% 42%, black 34%, rgba(0,0,0,0.82) 56%, transparent 86%)',
          }}
        >
          <img
            src={SILHOUETTE_FIGURE_URL}
            alt="Silueta průvodce ALTERED otočená ke klientovi v teplém protisvětle"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-top"
            style={{ opacity: 0.94 }}
          />
        </div>
      </div>

      {/* Layer 4: Drifting volumetric mist weaving gently in front of the water & figure edges */}
      <div
        className="pointer-events-none absolute -inset-2 will-change-transform motion-reduce:transform-none"
        style={{
          transform: `translate3d(${fxX}px, ${fxY}px, 0)`,
          transition: pointer.inside
            ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 750ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <GuideMistCanvas active={isActive} />
      </div>

      {/* Subtle museum edge vignette keeping the figure firmly anchored */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 90% at 50% 48%, transparent 56%, rgba(8, 9, 24, 0.48) 100%)',
        }}
      />
    </div>
  );
}

interface GuideSilhouetteBadgeProps {
  isActive?: boolean;
}

/**
 * Compact avatar displaying the backlit ALTERED figure whose warm amber halo
 * breathes gently while the guide thinks or speaks.
 */
export function GuideSilhouetteBadge({ isActive = false }: GuideSilhouetteBadgeProps) {
  return (
    <div
      className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-full border transition-all duration-500 ${
        isActive
          ? 'border-[#f4cf86]/80 shadow-[0_0_20px_rgba(244,196,104,0.45)]'
          : 'border-[#e5c685]/35 shadow-[0_0_10px_rgba(229,198,133,0.16)]'
      }`}
    >
      <img
        src={SILHOUETTE_FIGURE_URL}
        alt="Silueta průvodce ALTERED"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
