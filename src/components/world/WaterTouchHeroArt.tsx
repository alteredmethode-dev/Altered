import waterTouchSquareImg from '../../assets/images/water_touch_square_v2_1797746721602.jpg';
import { WaterMistCanvas } from './WaterMistCanvas';

/**
 * Displays the second ALTERED artwork (full crescent moon, reaching hand,
 * golden ripples, and submerged mask) inside a balanced full 1:1 square
 * frame seen from slightly further back so every core element stays cleanly
 * visible. The moon remains still and calm while soft mist rises off the water.
 */
export function WaterTouchHeroArt() {
  return (
    <div className="relative mx-auto flex w-full justify-center select-none">
      {/* Soft ambient backlight halo blending the square harmoniously into deep indigo space */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[3rem] opacity-72"
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 62% 24%, rgba(168, 92, 198, 0.24) 0%, transparent 68%), radial-gradient(ellipse 60% 48% at 52% 62%, rgba(229, 198, 133, 0.16) 0%, transparent 65%), radial-gradient(ellipse 56% 42% at 38% 80%, rgba(46, 196, 190, 0.16) 0%, transparent 70%)',
        }}
      />

      {/* Stable full-square artwork frame showing the full moon, hand, water, and mask */}
      <div className="relative aspect-square w-full max-w-[460px] lg:max-w-[490px] overflow-hidden rounded-[2px] border border-[#e5c685]/22 bg-[#0a0b20] shadow-[0_28px_80px_rgba(4,5,16,0.78)]">
        <img
          src={waterTouchSquareImg}
          alt="Ruka dotýkající se vodní hladiny se zlatými odlesky, maska pod hladinou a celý srpek měsíce"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />

        {/* Independent overlay 1: Gentle breathing pearlescent glow softly drifting around the crescent moon */}
        <div
          aria-hidden="true"
          className="world-moon-aura pointer-events-none absolute left-[57%] top-[13%] h-[42%] w-[42%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(242, 232, 255, 0.28) 0%, rgba(176, 98, 212, 0.14) 44%, transparent 72%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Independent overlay 2: Soft circular ripples expanding strictly from the fingertips on the water */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[49.5%] top-[56.5%] h-[18%] w-[34%] -translate-x-1/2 -translate-y-1/2"
        >
          <span className="world-ripple-1 absolute left-1/2 top-1/2 block h-full w-full rounded-full border border-[#f2d699]/62 shadow-[0_0_12px_rgba(229,198,133,0.42)]" />
          <span className="world-ripple-2 absolute left-1/2 top-1/2 block h-full w-full rounded-full border border-[#68e0dc]/52 shadow-[0_0_10px_rgba(46,196,190,0.32)]" />
          <span className="world-ripple-3 absolute left-1/2 top-1/2 block h-full w-full rounded-full border border-[#e5c685]/48" />
        </div>

        {/* Independent overlay 2: Soft golden light shimmer gliding along the water surface */}
        <div
          aria-hidden="true"
          className="world-water-glint pointer-events-none absolute left-[35%] top-[53%] h-[9%] w-[44%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(245, 214, 145, 0.3) 0%, rgba(229, 198, 133, 0.1) 48%, transparent 75%)',
            mixBlendMode: 'screen',
          }}
        />
        <div
          aria-hidden="true"
          className="world-water-glint-alt pointer-events-none absolute left-[28%] top-[78%] h-[11%] w-[52%] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(229, 198, 133, 0.2) 0%, rgba(62, 198, 195, 0.09) 52%, transparent 78%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Independent overlay 3: Gentle volumetric rising mist drifting smoothly off the water surface */}
        <WaterMistCanvas />

        {/* Subtle inner hairline vignette fusing edges into the indigo universe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 92% 92% at 50% 48%, transparent 58%, rgba(10, 11, 32, 0.38) 100%)',
          }}
        />
      </div>
    </div>
  );
}
