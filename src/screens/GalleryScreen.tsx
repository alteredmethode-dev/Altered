import { useCallback, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { ArtworkFrame } from '../components/gallery/ArtworkFrame';
import { GalleryLightbox } from '../components/gallery/GalleryLightbox';
import { WorldAmbientCanvas } from '../components/world/WorldAmbientCanvas';
import { GALLERY_ARTWORKS } from '../data/galleryArtworks';

interface GalleryScreenProps {
  selectedArtworkId: string | null;
  onSelectArtwork: (artworkId: string) => void;
  onStartGuide?: (artworkId: string) => void;
  onBack: () => void;
}

/**
 * Interactive ALTERED gallery featuring 20 atmospheric artworks with subtle
 * living overlays, enlarged inspection modal, and persistent artwork selection
 * stored in application state for the future AI conversation.
 */
export function GalleryScreen({
  selectedArtworkId,
  onSelectArtwork,
  onStartGuide,
  onBack,
}: GalleryScreenProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const selectedArtwork = useMemo(
    () => GALLERY_ARTWORKS.find((a) => a.id === selectedArtworkId) ?? null,
    [selectedArtworkId]
  );

  const handleClose = useCallback(() => setActiveIndex(null), []);
  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + GALLERY_ARTWORKS.length) % GALLERY_ARTWORKS.length
    );
  }, []);
  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ARTWORKS.length));
  }, []);

  const activeArtwork = activeIndex !== null ? GALLERY_ARTWORKS[activeIndex] : null;

  return (
    <div className="world-scroll world-page-enter relative h-dvh w-screen overflow-y-auto overflow-x-hidden bg-[#08091b] text-[#f3efe6]">
      {/* Fixed deep indigo cosmos & slowly pulsing nebula layers matching ALTERED */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="world-bg-drift absolute -inset-10"
          style={{
            background:
              'linear-gradient(180deg, #07081a 0%, #100e2c 34%, #0c1328 68%, #08091c 100%)',
          }}
        />
        <div
          className="world-nebula-a absolute -left-24 top-[8%] h-[520px] w-[520px] rounded-full sm:h-[680px] sm:w-[680px]"
          style={{
            background:
              'radial-gradient(circle, rgba(148, 74, 178, 0.22) 0%, rgba(74, 40, 126, 0.1) 46%, transparent 72%)',
          }}
        />
        <div
          className="world-nebula-b absolute -right-24 top-[42%] h-[480px] w-[480px] rounded-full sm:h-[640px] sm:w-[640px]"
          style={{
            background:
              'radial-gradient(circle, rgba(46, 196, 190, 0.18) 0%, rgba(28, 78, 126, 0.1) 46%, transparent 72%)',
          }}
        />
      </div>

      {/* Independent drifting stars and golden/pearlescent dust */}
      <WorldAmbientCanvas />

      {/* Clean single-row 3-zone top bar */}
      <header className="sticky top-0 z-30 border-b border-[#e5c685]/14 bg-[#090a20]/84 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-5 py-3.5 sm:gap-8 sm:px-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={onBack}
            className="font-display text-[1.28rem] font-normal tracking-[0.28em] text-[#f5f0e6] transition-colors hover:text-[#edd39b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            ALTERED
          </button>

          {/* Zone 2: Quiet unboxed context text */}
          <span className="hidden sm:inline font-sans text-[0.76rem] tracking-[0.18em] text-[#c8cee0]">
            Galerie dvaceti obrazů
          </span>

          {/* Zone 3: Return to informational page */}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#dfc184]/45 bg-[#121536]/70 px-4 py-2 font-sans text-[0.74rem] font-medium tracking-[0.14em] text-[#f2e2be] transition-all duration-200 hover:border-[#dfc184] hover:bg-[#1a1e4d] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Zpět
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1280px] px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        {/* Intro heading */}
        <section className="mx-auto max-w-[44rem] text-center">
          <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#8fe0dc]">
            GALERIE ALTERED
          </p>
          <h1
            className="mt-3 font-display font-light leading-[1.18] text-[#f6f1e7] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.15rem)' }}
          >
            Vyber si obraz, který tě osloví
          </h1>
          <p className="mt-4 font-sans text-[0.96rem] sm:text-[1rem] font-light leading-[1.72] text-[#d6dceb]/90 [text-wrap:balance]">
            Zastav se u toho, který tě přitahuje, uklidňuje, provokuje nebo v tobě probouzí
            zvědavost. Kliknutím ho zvětšíš a potvrdíš svůj výběr.
          </p>

        </section>

        {/* Active selection summary strip (no artwork title or description) */}
        {selectedArtwork && (
          <div
            role="status"
            className="world-msg-enter mx-auto mt-8 flex max-w-[42rem] items-center justify-center gap-2.5 border-y border-[#6ee0da]/32 bg-[#0e1e36]/55 px-6 py-4 text-center font-sans text-[0.9rem] text-[#e3f7f6]"
          >
            <Check className="h-4 w-4 shrink-0 text-[#6ee0da]" aria-hidden="true" />
            <span>Vybraný obraz je uložen pro budoucí rozhovor.</span>
          </div>
        )}

        {/* Responsive gallery grid */}
        <section
          aria-label="Seznam dvaceti obrazů galerie ALTERED"
          className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        >
          {GALLERY_ARTWORKS.map((artwork, index) => {
            const isSelected = artwork.id === selectedArtworkId;
            return (
              <button
                key={artwork.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Otevřít obraz ${String(artwork.order).padStart(2, '0')}`}
                className={`group relative overflow-hidden rounded-[2px] border text-left transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091b] ${
                  isSelected
                    ? 'border-[#6ee0da]/80 shadow-[0_18px_46px_rgba(46,196,190,0.28)]'
                    : 'border-[#e5c685]/16 hover:border-[#dfc184]/55'
                }`}
              >
                <ArtworkFrame artwork={artwork} />

                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#6ee0da]/75 bg-[#0c1e34]/82 text-[#7ce2dc] backdrop-blur-sm"
                  >
                    <Check className="h-4 w-4" />
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Quiet disclaimer */}
        <footer className="mt-16 border-t border-white/10 pt-8 text-center">
          <p className="font-sans text-[0.8rem] font-light text-[#aeb7d0]/78">
            ALTERED je nástroj sebereflexe a nenahrazuje psychoterapii.
          </p>
        </footer>
      </main>

      {/* Enlarged artwork modal */}
      {activeArtwork && (
        <GalleryLightbox
          artwork={activeArtwork}
          totalCount={GALLERY_ARTWORKS.length}
          isSelected={activeArtwork.id === selectedArtworkId}
          onClose={handleClose}
          onPrev={handlePrev}
          onNext={handleNext}
          onConfirmSelect={(artworkId) => {
            onSelectArtwork(artworkId);
            if (onStartGuide) {
              setActiveIndex(null);
              onStartGuide(artworkId);
            }
          }}
        />
      )}
    </div>
  );
}
