import { type PointerEvent, useState } from 'react';
import type { GalleryArtwork } from '../../types/app';
import { ArtworkAtmosphereOverlay } from './ArtworkAtmosphereOverlay';
import { TemporaryArtworkStudy } from './TemporaryArtworkStudy';

interface ArtworkFrameProps {
  artwork: GalleryArtwork;
  className?: string;
}

/**
 * Renders each generated fine-art photograph (01–20) inside an undistorted
 * 4:3 frame with smooth interactive 3D depth parallax and a cursor-tracking soft light sheen.
 * Strictly uses flat translation & uniform scale — ZERO skew, warping, or
 * bending of human figures, faces, hands, or architecture.
 */
export function ArtworkFrame({ artwork, className = '' }: ArtworkFrameProps) {
  const [pointer, setPointer] = useState({ x: 0, y: 0, active: false });

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setPointer({ x: nx, y: ny, active: true });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0, y: 0, active: false });
  };

  // Gentle opposite-direction flat parallax between rigid artwork and floating atmosphere layer
  const imgShiftX = pointer.active ? (-pointer.x * 7).toFixed(2) : '0';
  const imgShiftY = pointer.active ? (-pointer.y * 5).toFixed(2) : '0';
  const imgScale = pointer.active ? '1.055' : '1.02';

  const fxShiftX = pointer.active ? (pointer.x * 10).toFixed(2) : '0';
  const fxShiftY = pointer.active ? (pointer.y * 7).toFixed(2) : '0';

  const sheenX = ((pointer.x + 1) * 50).toFixed(1);
  const sheenY = ((pointer.y + 1) * 50).toFixed(1);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative aspect-[4/3] w-full overflow-hidden bg-[#0a0b20] ${className}`}
    >
      {/* Rigid, strictly undistorted image layer with gentle flat pan & uniform zoom */}
      <div
        className="h-full w-full will-change-transform motion-reduce:transform-none"
        style={{
          transform: `translate3d(${imgShiftX}px, ${imgShiftY}px, 0) scale(${imgScale})`,
          transition: pointer.active
            ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {artwork.imageUrl ? (
          <img
            src={artwork.imageUrl}
            alt={`Obraz ${String(artwork.order).padStart(2, '0')}`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
        ) : artwork.studyKey ? (
          <TemporaryArtworkStudy studyKey={artwork.studyKey} title={`Obraz ${String(artwork.order).padStart(2, '0')}`} />
        ) : null}
      </div>

      {/* Elevated atmospheric layer shifting gently in opposite direction for clean 3D depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 will-change-transform motion-reduce:transform-none"
        style={{
          transform: `translate3d(${fxShiftX}px, ${fxShiftY}px, 0)`,
          transition: pointer.active
            ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 700ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <ArtworkAtmosphereOverlay type={artwork.animation} seed={artwork.order} />
      </div>

      {/* Soft cursor-tracking gallery light reflection sheen (pure additive light, zero distortion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          opacity: pointer.active ? 0.52 : 0,
          background: `radial-gradient(circle 180px at ${sheenX}% ${sheenY}%, rgba(242, 224, 178, 0.16) 0%, rgba(86, 222, 218, 0.08) 45%, transparent 78%)`,
          mixBlendMode: 'screen',
        }}
      />

      {/* Subtle museum edge vignette grounding every image in deep indigo space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 90% at 50% 48%, transparent 58%, rgba(8, 9, 24, 0.42) 100%)',
        }}
      />
    </div>
  );
}
