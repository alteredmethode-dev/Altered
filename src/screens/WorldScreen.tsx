import { useState } from 'react';
import { ArrowLeft, Coffee, Mail } from 'lucide-react';
import { DeeperPathsSection } from '../components/world/DeeperPathsSection';
import { WaterTouchHeroArt } from '../components/world/WaterTouchHeroArt';
import { WorldAmbientCanvas } from '../components/world/WorldAmbientCanvas';
import { WorldPillarsSection } from '../components/world/WorldPillarsSection';

interface WorldScreenProps {
  onBack: () => void;
  onTryFree?: () => void;
  onOpenMirror?: () => void;
}

/**
 * Second informational page of ALTERED — natural continuation of the intro
 * world with layered independent animations (stars, pulsing nebulae, golden
 * dust, concentric fingertip ripples, water shimmer) and zero image distortion.
 */
export function WorldScreen({ onBack, onTryFree, onOpenMirror }: WorldScreenProps) {
  const [galleryNoticeVisible, setGalleryNoticeVisible] = useState(false);
  const [supportNoticeVisible, setSupportNoticeVisible] = useState(false);

  return (
    <div className="world-scroll world-page-enter relative h-dvh w-screen overflow-y-auto overflow-x-hidden bg-[#08091b] text-[#f3efe6]">
      {/* Fixed deep indigo cosmos & slowly pulsing nebula layers (separate from artwork) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="world-bg-drift absolute -inset-10"
          style={{
            background:
              'linear-gradient(180deg, #07081a 0%, #100e2c 32%, #0c1328 66%, #08091c 100%)',
          }}
        />
        <div
          className="world-nebula-a absolute -left-24 top-[6%] h-[520px] w-[520px] rounded-full sm:h-[680px] sm:w-[680px]"
          style={{
            background:
              'radial-gradient(circle, rgba(148, 74, 178, 0.24) 0%, rgba(74, 40, 126, 0.12) 45%, transparent 72%)',
          }}
        />
        <div
          className="world-nebula-b absolute -right-20 top-[34%] h-[480px] w-[480px] rounded-full sm:h-[640px] sm:w-[640px]"
          style={{
            background:
              'radial-gradient(circle, rgba(46, 196, 190, 0.18) 0%, rgba(28, 78, 126, 0.1) 46%, transparent 72%)',
          }}
        />
        <div
          className="world-nebula-a absolute bottom-[-120px] left-[22%] h-[460px] w-[560px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(229, 198, 133, 0.12) 0%, rgba(122, 64, 148, 0.08) 48%, transparent 72%)',
          }}
        />
      </div>

      {/* Independent drifting stars and golden/pearlescent dust motes */}
      <WorldAmbientCanvas />

      {/* Minimal single-row sticky navigation bar (3-zone contract) */}
      <header className="sticky top-0 z-30 border-b border-[#e5c685]/14 bg-[#090a20]/82 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-3.5 sm:gap-8 sm:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={onBack}
            className="font-display text-[1.28rem] font-normal tracking-[0.28em] text-[#f5f0e6] transition-colors hover:text-[#edd39b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            ALTERED
          </button>

          {/* Zone 2: Concise single-line section links */}
          <nav
            aria-label="Navigace na stránce"
            className="hidden md:flex items-center gap-6 font-sans text-[0.78rem] font-normal tracking-[0.06em] text-[#cdd3e4]"
          >
            <a
              href="#co-je-altered"
              className="transition-colors hover:text-[#f3e2be] whitespace-nowrap shrink-0"
            >
              Co je Altered
            </a>
            <a
              href="#o-projektu"
              className="transition-colors hover:text-[#f3e2be] whitespace-nowrap shrink-0"
            >
              O projektu
            </a>
            <a
              href="#bezplatna-cesta"
              className="transition-colors hover:text-[#f3e2be] whitespace-nowrap shrink-0"
            >
              Bezplatná cesta
            </a>
            <a
              href="#tri-cesty"
              className="transition-colors hover:text-[#f3e2be] whitespace-nowrap shrink-0"
            >
              Tři cesty
            </a>
            <a
              href="#kontakt"
              className="transition-colors hover:text-[#f3e2be] whitespace-nowrap shrink-0"
            >
              Kontakt
            </a>
          </nav>

          {/* Zone 3: Functional return action */}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#dfc184]/45 bg-[#121536]/70 px-4 py-2 font-sans text-[0.74rem] font-medium tracking-[0.14em] text-[#f2e2be] transition-all duration-200 hover:border-[#dfc184] hover:bg-[#1a1e4d] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Zpět na úvod
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pb-20 pt-10 sm:px-8 sm:pt-14 lg:pt-20">
        {/* SECTION 3: Co je ALTERED? paired with the undistorted hand/water/moon artwork */}
        <section
          id="co-je-altered"
          className="grid scroll-mt-24 grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14"
        >
          {/* Left on desktop, top on mobile: main second artwork */}
          <div className="lg:col-span-5">
            <WaterTouchHeroArt />
          </div>

          {/* Right on desktop: semi-transparent readable panel */}
          <div className="lg:col-span-7">
            <div className="rounded-[2px] border border-[#e5c685]/20 bg-[#0d0f2a]/76 p-7 shadow-[0_24px_64px_rgba(4,5,16,0.58)] backdrop-blur-sm sm:p-10 lg:p-12">
              <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#8fe0dc]">
                CO JE ALTERED?
              </p>

              <h1
                className="mt-4 font-display font-light leading-[1.18] tracking-[0.015em] text-[#f6f1e7] [text-wrap:balance]"
                style={{ fontSize: 'clamp(1.95rem, 3.8vw, 3rem)' }}
              >
                Co když jeden obraz má moc změnit způsob, jakým se na něco díváš?
              </h1>

              <div className="my-7 flex items-center gap-3" aria-hidden="true">
                <span className="h-px w-12 bg-gradient-to-r from-[#dfc184]/75 to-transparent" />
                <span className="h-1.5 w-1.5 rotate-45 border border-[#dfc184]/80" />
              </div>

              <div className="space-y-5 font-sans text-[0.98rem] sm:text-[1.03rem] font-light leading-[1.8] text-[#e2e5f1]/94">
                <p>ALTERED Jde o setkání s vlastním vnímáním.</p>
                <p>
                  Prostřednictvím obrazů a rozhovoru můžeš objevovat nové pohledy na své reakce,
                  postoje a životní zkušenosti.
                </p>
                <p>ALTERED ti neříká, kdo jsi.</p>
                <p className="font-display text-[1.24rem] italic text-[#f1dfb6]">
                  Pomáhá ti klást otázky, které tě možná dosud nenapadly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet architectural section divider */}
        <div className="my-16 sm:my-22 flex items-center justify-center gap-4" aria-hidden="true">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#e5c685]/40 sm:w-32" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#e5c685]/60" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#e5c685]/40 sm:w-32" />
        </div>

        {/* Three main pillar cards: Kdo je za vznikem ALTERED, Metoda ALTERED, Vnitřní posun */}
        <WorldPillarsSection />

        {/* Quiet architectural section divider */}
        <div className="my-20 sm:my-24 flex items-center justify-center gap-4" aria-hidden="true">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#e5c685]/40 sm:w-32" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#e5c685]/60" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#e5c685]/40 sm:w-32" />
        </div>

        {/* SECTION 4: Bezplatná cesta ALTERED */}
        <section id="bezplatna-cesta" className="scroll-mt-24">
          <div className="mx-auto max-w-[48rem] text-center">
            <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#dfc184]">
              BEZPLATNÁ CESTA ALTERED
            </p>
            <h2
              className="mt-4 font-display font-light leading-[1.2] text-[#f6f1e7] [text-wrap:balance]"
              style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.75rem)' }}
            >
              Jeden obraz. Jeden rozhovor. Tvůj vlastní pohled.
            </h2>

            <div className="mt-8 space-y-5 font-sans text-[0.98rem] sm:text-[1.03rem] font-light leading-[1.82] text-[#dce1ef]/92">
              <p>„Čeká tě galerie dvaceti obrazů.</p>
              <p>Každý zachycuje jinou situaci, atmosféru nebo okamžik.</p>
              <p>
                Vybereš si jeden, který tě přitahuje, uklidňuje, rozčiluje nebo v tobě vyvolává
                zvědavost.
              </p>
              <p>Potom začne rozhovor s průvodcem ALTERED.</p>
              <p>Můžeš psát nebo diktovat své odpovědi pomocí mikrofonu.</p>
              <p>
                Průvodce můžeš poslouchat ženským nebo mužským hlasem. Pokud preferuješ ticho,
                můžeš komunikovat pouze textově.
              </p>
              <p>Vybraný obraz zůstane po celou dobu rozhovoru viditelný.</p>
              <p>Na závěr získáš osobní shrnutí a doporučení jedné ze tří hlubších cest.“</p>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (onTryFree) {
                    onTryFree();
                  } else {
                    setGalleryNoticeVisible((prev) => !prev);
                  }
                }}
                className="inline-flex min-h-[50px] items-center justify-center border border-[#dfc184]/70 bg-[#141740]/82 px-10 py-3.5 font-sans text-[0.8rem] font-medium tracking-[0.26em] pl-[calc(2.5rem+0.26em)] text-[#f6e8c7] transition-all duration-200 hover:border-[#dfc184] hover:bg-[#1e2258] hover:text-white hover:shadow-[0_0_28px_rgba(223,193,132,0.28)] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08091b]"
              >
                VYZKOUŠET ZDARMA
              </button>

              {galleryNoticeVisible && (
                <p
                  role="status"
                  className="world-msg-enter max-w-[30rem] font-sans text-[0.86rem] font-light leading-[1.6] text-[#9de2de]"
                >
                  Galerie dvaceti obrazů je právě v přípravě. Toto tlačítko bude jejím vstupním
                  místem v další etapě projektu ALTERED.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Quiet architectural section divider */}
        <div className="my-20 sm:my-24 flex items-center justify-center gap-4" aria-hidden="true">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-[#c88ad8]/40 sm:w-32" />
          <span className="h-1.5 w-1.5 rotate-45 border border-[#c88ad8]/60" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-[#c88ad8]/40 sm:w-32" />
        </div>

        {/* SECTION 6: Tři hlubší cesty */}
        <section id="tri-cesty" className="scroll-mt-24">
          <div className="mb-12 text-center lg:mb-14">
            <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#dfc184]">
              TŘI HLUBŠÍ CESTY
            </p>
            <h2
              className="mt-3 font-display font-light leading-[1.2] text-[#f6f1e7] [text-wrap:balance]"
              style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.75rem)' }}
            >
              Některé otázky si zaslouží více času.
            </h2>
          </div>

          <DeeperPathsSection onOpenMirror={onOpenMirror} />
        </section>

        {/* SECTION 7: Podpoř vznik ALTERED */}
        <section id="podpora" className="mt-20 scroll-mt-24 sm:mt-24">
          <div className="mx-auto max-w-[44rem] rounded-[2px] border border-[#e5c685]/22 bg-gradient-to-b from-[#151332]/80 to-[#0c0d24]/86 px-7 py-10 text-center sm:px-12 sm:py-12">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#e5c685]/35 bg-[#1d1838]/80 text-[#edd092]">
              <Coffee className="h-5 w-5" aria-hidden="true" />
            </div>

            <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#dfc184]">
              PODPOŘ VZNIK ALTERED
            </p>
            <h2 className="mt-3 font-display text-[1.9rem] sm:text-[2.2rem] font-light text-[#f6f1e7]">
              Pomoz ALTERED růst
            </h2>

            <div className="mx-auto mt-5 max-w-[34rem] space-y-3 font-sans text-[0.95rem] font-light leading-[1.78] text-[#dce1ef]/90">
              <p>„ALTERED je nezávislý projekt ve vývoji.</p>
              <p>
                Pokud tě jeho myšlenka oslovila, můžeš dobrovolně přispět na rozvoj této metody a
                vznik dalších interaktivních cest.“
              </p>
            </div>

            <div className="mt-8 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setSupportNoticeVisible((prev) => !prev)}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 border border-[#edd092]/60 bg-[#241c38]/82 px-8 py-3 font-sans text-[0.78rem] font-medium tracking-[0.2em] text-[#f7e7c1] transition-all duration-200 hover:border-[#f4dc9f] hover:bg-[#2f2448] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#edd092]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d24]"
              >
                <Coffee className="h-4 w-4 text-[#f0d18d]" aria-hidden="true" />
                PODPOŘIT ALTERED
              </button>

              {supportNoticeVisible && (
                <p
                  role="status"
                  className="world-msg-enter max-w-[28rem] font-sans text-[0.84rem] font-light leading-[1.6] text-[#e5d2a6]"
                >
                  Odkaz na Buy Me a Coffee doplníme po dokončení příprav. Děkujeme za tvou přízeň.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 8: Kontakt & Disclaimer */}
        <footer
          id="kontakt"
          className="mt-20 scroll-mt-24 border-t border-[#e5c685]/16 pt-12 text-center"
        >
          <p className="font-sans text-[0.72rem] font-medium tracking-[0.26em] text-[#8fe0dc]">
            KONTAKT
          </p>
          <h2 className="mt-3 font-display text-[1.75rem] sm:text-[2.05rem] font-light text-[#f5f0e6]">
            Máš otázku nebo nápad?
          </h2>
          <p className="mx-auto mt-4 max-w-[32rem] font-sans text-[0.94rem] font-light leading-[1.7] text-[#cfd5e6]/88">
            ALTERED je projekt ve vývoji. Uvítáme zpětnou vazbu, podněty i možnosti spolupráce.
          </p>

          <div className="mt-6 flex justify-center">
            <a
              href="mailto:alteredmethode@gmail.com"
              className="inline-flex min-h-[44px] items-center gap-2.5 font-sans text-[0.98rem] tracking-[0.04em] text-[#f2dbb0] underline decoration-[#dfc184]/45 underline-offset-4 transition-colors hover:text-white hover:decoration-[#f4dc9f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
            >
              <Mail className="h-4 w-4 text-[#dfc184]" aria-hidden="true" />
              alteredmethode@gmail.com
            </a>
          </div>

          <div className="mx-auto mt-10 max-w-[38rem] border-t border-white/10 pt-6">
            <p className="font-sans text-[0.82rem] font-light leading-[1.6] text-[#b8bfd4]/82">
              ALTERED je nástroj sebereflexe a nenahrazuje psychoterapii.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
