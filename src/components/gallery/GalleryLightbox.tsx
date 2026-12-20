import { useEffect } from 'react';
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryArtwork } from '../../types/app';
import { ArtworkFrame } from './ArtworkFrame';

interface GalleryLightboxProps {
  artwork: GalleryArtwork;
  totalCount: number;
  isSelected: boolean;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onConfirmSelect: (artworkId: string) => void;
}

/**
 * Enlarged inspection modal for a single gallery artwork allowing the visitor
 * to contemplate it closely and confirm their selection for the future AI dialogue.
 */
export function GalleryLightbox({
  artwork,
  totalCount,
  isSelected,
  onClose,
  onPrev,
  onNext,
  onConfirmSelect,
}: GalleryLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Obraz ${String(artwork.order).padStart(2, '0')} z ${totalCount}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060718]/90 p-4 backdrop-blur-md sm:p-6 md:p-10"
      onClick={onClose}
    >
      <div
        className="world-page-enter relative flex max-h-[94dvh] w-full max-w-[960px] flex-col overflow-y-auto rounded-[2px] border border-[#e5c685]/26 bg-[#0c0e28]/96 shadow-[0_32px_90px_rgba(3,4,14,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Enlarged artwork stage with close and prev/next browsing arrows */}
        <div className="relative bg-[#07081a]">
          <ArtworkFrame artwork={artwork} />

          <button
            type="button"
            onClick={onClose}
            aria-label="Zavřít náhled obrazu"
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-[#0a0c24]/75 text-[#f3efe6] backdrop-blur-sm transition-colors hover:border-[#dfc184]/80 hover:bg-[#141740]/92 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Předchozí obraz"
            className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#0a0c24]/72 text-[#f3efe6] transition-all hover:border-[#dfc184]/80 hover:bg-[#141740]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Další obraz"
            className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center border border-white/20 bg-[#0a0c24]/72 text-[#f3efe6] transition-all hover:border-[#dfc184]/80 hover:bg-[#141740]/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Clean confirmation action bar with no title or description */}
        <div className="flex flex-col items-center justify-center gap-3 px-6 py-5 sm:flex-row sm:justify-end sm:px-8 sm:py-6">
          {isSelected && (
            <p
              role="status"
              className="world-msg-enter inline-flex items-center gap-2 font-sans text-[0.84rem] text-[#8be3de] sm:mr-auto"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              Uloženo pro tvůj budoucí rozhovor.
            </p>
          )}

          <button
            type="button"
            onClick={() => onConfirmSelect(artwork.id)}
            className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 border px-7 py-3 font-sans text-[0.76rem] font-medium tracking-[0.2em] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0e28] ${
              isSelected
                ? 'border-[#6ee0da]/80 bg-[#143044]/85 text-[#e6faf8]'
                : 'border-[#dfc184]/75 bg-[#181b45]/88 text-[#f7e8c8] hover:border-[#f2d699] hover:bg-[#232761] hover:text-white hover:shadow-[0_0_24px_rgba(223,193,132,0.28)]'
            }`}
          >
            {isSelected ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                OBRAZ JE VYBRÁN
              </>
            ) : (
              'TENTO OBRAZ SI VYBÍRÁM'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
