import { type MutableRefObject, useEffect, useRef, useState } from 'react';
import { buildAlteredScene } from '../scene/buildAlteredScene';
import type { AlteredSceneHandle } from '../types/app';

const MAIN_ARTWORK_URL = '/assets/aistudio/altered_985c18b9.jpg';

interface AlteredCanvasProps {
  sceneRef?: MutableRefObject<AlteredSceneHandle | null>;
}

/**
 * Isolated WebGL canvas container hosting the main ALTERED artwork inside a
 * deep atmospheric 3D scene. Keeps the static image underneath as an instant
 * zero-flash backdrop and graceful fallback if WebGL is unavailable.
 */
export function AlteredCanvas({ sceneRef }: AlteredCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [canvasVisible, setCanvasVisible] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let handle: AlteredSceneHandle | null = null;
    try {
      handle = buildAlteredScene({
        container,
        onTextureReady: () => setCanvasVisible(true),
        onContextLost: () => setCanvasVisible(false),
        onContextRestored: () => setCanvasVisible(true),
      });
      if (sceneRef) {
        sceneRef.current = handle;
      }
    } catch {
      setCanvasVisible(false);
    }

    return () => {
      if (sceneRef) {
        sceneRef.current = null;
      }
      handle?.dispose();
    };
  }, [sceneRef]);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden altered-fallback-bg" aria-hidden="true">
      <img
        src={MAIN_ARTWORK_URL}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        ref={mountRef}
        className={`relative h-full w-full transition-opacity duration-700 ${
          canvasVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
