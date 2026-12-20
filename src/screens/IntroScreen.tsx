import { useCallback, useEffect, useRef, useState } from 'react';
import { AlteredCanvas } from '../components/AlteredCanvas';
import type { AlteredSceneHandle } from '../types/app';

interface IntroScreenProps {
  onEnter?: () => void;
}

/**
 * Single opening screen of ALTERED.
 * Anchors typography gracefully in the lower sanctuary band so the cosmic
 * crescent, full moon, waterline, and both 3D faces stay unobstructed.
 */
export function IntroScreen({ onEnter }: IntroScreenProps) {
  const sceneRef = useRef<AlteredSceneHandle | null>(null);
  const [resonating, setResonating] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleEnter = useCallback(() => {
    sceneRef.current?.triggerPulse();
    setResonating(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setResonating(false);
      timerRef.current = null;
      onEnter?.();
    }, onEnter ? 360 : 900);
  }, [onEnter]);

  return (
    <div className="relative h-dvh w-screen overflow-hidden">
      {/* Interactive moving 3D world */}
      <AlteredCanvas sceneRef={sceneRef} />

      {/* Measured contrast scrims leaving the faces and moon crystal clear */}
      <div className="pointer-events-none fixed inset-0 z-[1] altered-vignette" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-[2] altered-text-scrim" aria-hidden="true" />

      {/* Semantic foreground typography positioned gracefully at the lower center */}
      <main className="pointer-events-none relative z-10 flex h-full w-full flex-col items-center justify-end px-6 pb-9 pt-10 text-center sm:px-10 sm:pb-12 md:pb-14">
        <div className="pointer-events-auto flex w-full max-w-[40rem] flex-col items-center">
          <h1
            className="altered-enter-1 font-display font-light text-[#f7f2e8] tracking-[0.28em] sm:tracking-[0.38em] pl-[0.28em] sm:pl-[0.38em] leading-none"
            style={{
              fontSize: 'clamp(2.65rem, 7vw, 4.85rem)',
              textShadow: '0 2px 28px rgba(7, 8, 24, 0.88), 0 0 2px rgba(223, 193, 132, 0.34)',
            }}
          >
            ALTERED
          </h1>

          <p
            className="altered-enter-2 mt-3 sm:mt-4 font-display font-normal italic text-[#eae2cf] tracking-[0.02em] leading-[1.3] [text-wrap:balance]"
            style={{
              fontSize: 'clamp(1.15rem, 2.3vw, 1.55rem)',
              textShadow: '0 1px 18px rgba(6, 7, 22, 0.94)',
            }}
          >
            Ne všechno, co vidíš, je jen obraz.
          </p>

          {/* Quiet architectural hairline divider */}
          <div
            className="altered-enter-divider my-4 sm:my-5 flex items-center justify-center gap-3 origin-center"
            aria-hidden="true"
          >
            <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-[#dfc184]/75" />
            <span className="h-1.5 w-1.5 rotate-45 border border-[#dfc184]/85" />
            <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-[#dfc184]/75" />
          </div>

          <p
            className="altered-enter-3 max-w-[36rem] font-sans font-light text-[0.88rem] sm:text-[0.98rem] leading-[1.72] tracking-[0.014em] text-[#e5e9f4]/94 [text-wrap:balance]"
            style={{
              textShadow: '0 1px 16px rgba(6, 7, 22, 0.96)',
            }}
          >
            „Vstup do prostoru, kde se umění setkává s tvým vlastním vnímáním. Jeden obraz. Jeden
            rozhovor. Možnost podívat se na sebe jinak.“
          </p>

          <div className="altered-enter-4 mt-6 sm:mt-8">
            <button
              type="button"
              onClick={handleEnter}
              className={`group relative inline-flex min-h-[48px] items-center justify-center px-11 py-3.5 font-sans text-[0.78rem] sm:text-[0.82rem] font-medium tracking-[0.28em] pl-[calc(2.75rem+0.28em)] whitespace-nowrap shrink-0 cursor-pointer border transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0c22] active:scale-[0.98] ${
                resonating
                  ? 'border-[#5eead4]/90 bg-[#122640]/80 text-[#f9f5ec] shadow-[0_0_28px_rgba(42,191,185,0.34)]'
                  : 'border-[#dfc184]/65 bg-[#0c0f28]/72 text-[#f4e5c4] hover:border-[#dfc184] hover:bg-[#181c45]/84 hover:text-[#fdfaf3] hover:shadow-[0_0_26px_rgba(223,193,132,0.28)]'
              }`}
            >
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f3dfb0]/70 to-transparent opacity-65 transition-opacity duration-200 group-hover:opacity-100"
                aria-hidden="true"
              />
              VSTOUPIT
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
