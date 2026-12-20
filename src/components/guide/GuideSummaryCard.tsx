import { ArrowLeft, RotateCcw } from 'lucide-react';
import type { GalleryArtwork, GuideSummary } from '../../types/app';
import { ArtworkFrame } from '../gallery/ArtworkFrame';

interface GuideSummaryCardProps {
  artwork: GalleryArtwork;
  summary: GuideSummary;
  onContinueDialogue: () => void;
  onRestart: () => void;
  onBackToGallery: () => void;
}

/**
 * Displays the authentic reflection summary generated strictly from the
 * client's actual conversation responses. Contains no canned templates and
 * no paid-path recommendations.
 */
export function GuideSummaryCard({
  artwork,
  summary,
  onContinueDialogue,
  onRestart,
  onBackToGallery,
}: GuideSummaryCardProps) {
  return (
    <div className="world-page-enter mx-auto max-w-[900px] space-y-8">
      <div className="text-center">
        <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#8fe0dc]">
          SHRNUTÍ ROZHOVORU
        </p>
        <h1
          className="mt-3 font-display font-light leading-[1.18] text-[#f6f1e7] [text-wrap:balance]"
          style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.75rem)' }}
        >
          To, co se během rozhovoru objevilo
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-7 rounded-[2px] border border-[#e5c685]/22 bg-[#0d0f2a]/82 p-6 shadow-[0_28px_80px_rgba(4,5,16,0.68)] backdrop-blur-sm sm:p-9 lg:grid-cols-12 lg:gap-9">
        {/* Selected artwork stays visible alongside the summary */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[2px] border border-[#e5c685]/20">
            <ArtworkFrame artwork={artwork} />
          </div>
          <p className="mt-3 font-sans text-[0.78rem] font-light text-[#b5bdd6]/82">
            Odpovědi se po zavření nikam neukládají.
          </p>
        </div>

        {/* Six authentic summary paragraphs matching the active ALTERED prompt */}
        <div className="space-y-5 lg:col-span-7">
          <div className="border-b border-white/10 pb-4">
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#dfc184]">
              CO JSI ŘEKL/A
            </h2>
            <p className="mt-1.5 font-sans text-[0.94rem] font-light leading-[1.7] text-[#e7eaf4] whitespace-pre-wrap">
              {summary.whatYouSaid}
            </p>
          </div>

          <div className="border-b border-white/10 pb-4">
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#dfc184]">
              OPAKUJÍCÍ SE TÉMATA
            </h2>
            <p className="mt-1.5 font-sans text-[0.94rem] font-light leading-[1.7] text-[#e7eaf4] whitespace-pre-wrap">
              {summary.recurringThemes}
            </p>
          </div>

          <div className="border-b border-white/10 pb-4">
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#dfc184]">
              SOUVISLOSTI
            </h2>
            <p className="mt-1.5 font-sans text-[0.94rem] font-light leading-[1.7] text-[#e7eaf4] whitespace-pre-wrap">
              {summary.connections}
            </p>
          </div>

          <div className="border-b border-white/10 pb-4">
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#dfc184]">
              CO JSEM NABÍDL/A A CO JSI PŘIJAL/A NEBO ODMÍTL/A
            </h2>
            <p className="mt-1.5 font-sans text-[0.94rem] font-light leading-[1.7] text-[#e7eaf4] whitespace-pre-wrap">
              {summary.offeredVsAccepted}
            </p>
          </div>

          <div className="border-b border-white/10 pb-4">
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#8fe0dc]">
              OTEVŘENÉ OTÁZKY
            </h2>
            <p className="mt-1.5 font-sans text-[0.94rem] font-light leading-[1.7] text-[#e7eaf4] whitespace-pre-wrap">
              {summary.openQuestions}
            </p>
          </div>

          <div>
            <h2 className="font-sans text-[0.7rem] font-medium tracking-[0.2em] text-[#8fe0dc]">
              JEDEN MALÝ KROK
            </h2>
            <p className="mt-2 font-display text-[1.24rem] sm:text-[1.34rem] italic leading-[1.48] text-[#f4e2bc] whitespace-pre-wrap">
              {summary.oneSmallStep}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={onContinueDialogue}
          className="inline-flex min-h-[46px] items-center justify-center border border-[#dfc184]/65 bg-[#151840]/85 px-6 py-2.5 font-sans text-[0.76rem] font-medium tracking-[0.18em] text-[#f6e8c7] transition-all hover:border-[#dfc184] hover:bg-[#1f2358] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
        >
          POKRAČOVAT V ROZHOVORU
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#7fdcd7]/45 bg-[#12263e]/75 px-6 py-2.5 font-sans text-[0.76rem] font-medium tracking-[0.16em] text-[#daf6f4] transition-all hover:border-[#7fdcd7]/85 hover:bg-[#193556] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7fdcd7]/80"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          ZAČÍT ZNOVU
        </button>

        <button
          type="button"
          onClick={onBackToGallery}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-white/18 bg-[#10122e]/75 px-6 py-2.5 font-sans text-[0.76rem] font-medium tracking-[0.16em] text-[#dde2f0] transition-all hover:border-[#dfc184]/55 hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          VYBRAT JINÝ OBRAZ
        </button>
      </div>
    </div>
  );
}
