import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

const GUIDE_PORTAL_URL = '/src/assets/images/altered_guide_portal_1797619988490.jpg';

interface DialogueEntry {
  speaker: 'ALTERED' | 'KLIENT';
  text: string;
}

const SAMPLE_DIALOGUE: DialogueEntry[] = [
  { speaker: 'ALTERED', text: '„Co tě na tomto obraze zaujalo jako první?“' },
  { speaker: 'KLIENT', text: '„Ta prázdná židle.“' },
  { speaker: 'ALTERED', text: '„Co ti na ní připadá zvláštní?“' },
  { speaker: 'KLIENT', text: '„Že tam nikdo nesedí.“' },
  {
    speaker: 'ALTERED',
    text: '„Působí na tebe to prázdné místo spíš klidně, nebo nepříjemně? Nebo úplně jinak?“',
  },
];

/**
 * Interactive visual preview of the future ALTERED AI guide seated before a
 * monumental portal, paired with a progressive click-to-reveal sample dialogue.
 */
export function GuideDialoguePreview() {
  const [visibleCount, setVisibleCount] = useState(1);
  const allRevealed = visibleCount >= SAMPLE_DIALOGUE.length;

  const handleAdvance = () => {
    setVisibleCount((prev) => Math.min(SAMPLE_DIALOGUE.length, prev + 1));
  };

  const handleReplay = () => {
    setVisibleCount(1);
  };

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left: Atmospheric guide portrait sitting before the glowing gate */}
      <div className="relative overflow-hidden rounded-[2px] border border-[#e5c685]/18 bg-[#0b0d24] shadow-[0_24px_60px_rgba(4,5,16,0.65)] lg:col-span-6">
        <div className="relative aspect-[4/3] w-full overflow-hidden lg:h-full lg:aspect-auto">
          <img
            src={GUIDE_PORTAL_URL}
            alt="Lidská silueta průvodce ALTERED sedící v polostínu před monumentální světelnou branou"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />

          {/* Separate subtle mist & light movement strictly inside the archway opening */}
          <div
            aria-hidden="true"
            className="world-gate-mist pointer-events-none absolute left-[45%] top-[16%] h-[62%] w-[36%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse 65% 60% at 52% 48%, rgba(112, 224, 222, 0.26) 0%, rgba(176, 108, 212, 0.22) 45%, rgba(229, 198, 133, 0.14) 68%, transparent 100%)',
              mixBlendMode: 'screen',
            }}
          />

          {/* Quiet measured scrim along bottom edge for caption readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#08091c]/88 via-[#08091c]/35 to-transparent"
          />
          <p className="pointer-events-none absolute bottom-4 left-5 right-5 font-display text-[0.98rem] italic tracking-[0.02em] text-[#eae2cf]/90">
            Průvodce ALTERED před branou vnitřního prostoru
          </p>
        </div>
      </div>

      {/* Right: Progressive sample dialogue card */}
      <div className="flex flex-col justify-between rounded-[2px] border border-[#dfc184]/18 bg-[#0e102b]/72 p-6 sm:p-8 lg:col-span-6 lg:p-10">
        <div>
          <div className="flex items-center justify-between gap-4 border-b border-[#e5c685]/16 pb-4">
            <span className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#dfc184]">
              UKÁZKA ROZHOVORU
            </span>
            <span className="font-sans text-[0.75rem] tabular-nums text-[#b8bfd4]/80">
              {visibleCount} / {SAMPLE_DIALOGUE.length}
            </span>
          </div>

          <div
            className="mt-6 flex min-h-[268px] flex-col gap-5 sm:min-h-[296px]"
            aria-live="polite"
          >
            {SAMPLE_DIALOGUE.slice(0, visibleCount).map((entry, idx) => {
              const isGuide = entry.speaker === 'ALTERED';
              return (
                <div
                  key={`${entry.speaker}-${idx}`}
                  className={`world-msg-enter flex flex-col ${
                    isGuide ? 'items-start' : 'items-end'
                  }`}
                >
                  <span
                    className={`mb-1.5 font-sans text-[0.68rem] font-medium tracking-[0.2em] ${
                      isGuide ? 'text-[#7fdcd7]' : 'text-[#e6c98e]'
                    }`}
                  >
                    {entry.speaker}
                  </span>
                  <p
                    className={`max-w-[92%] font-display text-[1.12rem] sm:text-[1.22rem] leading-[1.52] ${
                      isGuide
                        ? 'text-[#f3efe6] text-left'
                        : 'text-[#e2d4f0] italic text-right'
                    }`}
                  >
                    {entry.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5c685]/14 pt-5">
          {!allRevealed ? (
            <button
              type="button"
              onClick={handleAdvance}
              className="inline-flex min-h-[44px] items-center justify-center border border-[#dfc184]/60 bg-[#15183f]/80 px-7 py-2.5 font-sans text-[0.76rem] font-medium tracking-[0.22em] text-[#f5e7c8] transition-all duration-200 hover:border-[#dfc184] hover:bg-[#1e2254] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e102b] whitespace-nowrap shrink-0"
            >
              DALŠÍ ODPOVĚĎ
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#7fdcd7]/45 bg-[#12263e]/70 px-6 py-2.5 font-sans text-[0.76rem] font-medium tracking-[0.2em] text-[#d6f5f2] transition-all duration-200 hover:border-[#7fdcd7]/85 hover:bg-[#183454] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fdcd7]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0e102b] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              PŘEHRÁT ZNOVU
            </button>
          )}

          <span className="font-sans text-[0.76rem] text-[#b4bcd2]/78">
            Ukázka budoucího rozhovoru · bez připojení AI
          </span>
        </div>
      </div>
    </div>
  );
}
