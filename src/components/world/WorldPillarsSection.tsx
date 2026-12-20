import { ArrowRight } from 'lucide-react';
import pavlaPortraitImg from '../../assets/images/pavla_editorial_altered_1797750005211.jpg';
import methodPortalImg from '../../assets/images/pillar_method_portal_1797737352311.jpg';
import shiftHaloImg from '../../assets/images/pillar_shift_halo_1797737352626.jpg';

interface PillarCard {
  id: string;
  title: string;
  subtitle?: string;
  text: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  href: string;
  accentLine: string;
}

const PILLAR_CARDS: PillarCard[] = [
  {
    id: 'creator',
    title: 'Kdo je za vznikem ALTERED',
    subtitle: 'Pavla V.F.',
    text: 'ALTERED vznikl z potřeby vytvořit tichý prostor, kde se člověk může potkat sám se sebou bez masek, rad a hodnocení.',
    image: pavlaPortraitImg,
    imageAlt: 'Pavla V.F., autorka projektu ALTERED',
    imagePosition: 'object-top',
    href: '#kontakt',
    accentLine: 'from-transparent via-[#e8c688]/70 to-transparent',
  },
  {
    id: 'method',
    title: 'Metoda ALTERED',
    text: 'Bezplatný rozhovor nad jedním obrazem otevře to, co se v tobě právě ozývá — přímo a bez připravených odpovědí. Tři dveře pak vedou ještě hlouběji k tomu, co v sobě přehlížíš a co tiše utváří tvoje reakce.',
    image: methodPortalImg,
    imageAlt: 'Kamenný portál vedoucí do tichého prostoru metody ALTERED',
    imagePosition: 'object-center',
    href: '#tri-cesty',
    accentLine: 'from-transparent via-[#7cded9]/70 to-transparent',
  },
  {
    id: 'shift',
    title: 'Vnitřní posun',
    text: 'Neslibuji zázraky. Na konci však pocítíš rozdíl — tyto cesty mají hluboký psychologicko-filozofický vliv.',
    image: shiftHaloImg,
    imageAlt: 'Silueta před světelným kruhem symbolizující vnitřní posun',
    imagePosition: 'object-center',
    href: '#bezplatna-cesta',
    accentLine: 'from-transparent via-[#d49be6]/70 to-transparent',
  },
];

/**
 * Three core pillars inspired by the user's reference layout:
 * 1) Who stands behind ALTERED (Pavla V.F.) with cropped enhanced portrait
 * 2) Metoda ALTERED (concise raw description of free dialogue & three doors)
 * 3) Vnitřní posun (two honest lines on psychological-philosophical impact)
 */
export function WorldPillarsSection() {
  return (
    <section id="o-projektu" className="scroll-mt-24">
      {/* Three framed square-visual cards matching the reference aesthetic */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-3 lg:gap-8">
        {PILLAR_CARDS.map((card) => (
          <a
            key={card.id}
            href={card.href}
            className="group relative flex flex-col overflow-hidden rounded-[6px] border border-[#e5c685]/22 bg-[#0c0d24]/82 shadow-[0_24px_64px_rgba(3,4,14,0.68)] transition-all duration-300 hover:-translate-y-1 hover:border-[#e5c685]/48 hover:shadow-[0_28px_72px_rgba(3,4,14,0.82)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            {/* Delicate luminous hairline across the top edge of each card */}
            <div
              aria-hidden="true"
              className={`pointer-events-none h-px w-full bg-gradient-to-r ${card.accentLine} opacity-80`}
            />

            {/* Full square image container */}
            <div className="relative aspect-square w-full overflow-hidden bg-[#070818]">
              <img
                src={card.image}
                alt={card.imageAlt}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${card.imagePosition} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]`}
              />
              {/* Soft bottom gradient blending the square image into the indigo card body */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0c0d24] via-[#0c0d24]/55 to-transparent"
              />
            </div>

            {/* Clean centered title, concise raw description, and subtle circular arrow */}
            <div className="flex flex-1 flex-col items-center px-6 pb-7 pt-3 text-center">
              <h3 className="font-display text-[1.45rem] sm:text-[1.55rem] font-normal leading-[1.22] tracking-[0.04em] text-[#f5f0e6] [text-wrap:balance]">
                {card.title}
              </h3>

              {card.subtitle && (
                <p className="mt-1.5 font-sans text-[0.76rem] font-medium tracking-[0.2em] text-[#e6c88a]">
                  {card.subtitle}
                </p>
              )}

              <p className="mt-3.5 max-w-[32ch] font-sans text-[0.9rem] font-light leading-[1.68] text-[#d9dfee]/90">
                {card.text}
              </p>

              <div className="mt-auto pt-6">
                <span
                  aria-hidden="true"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5c685]/42 text-[#edd39b] transition-all duration-300 group-hover:translate-x-0.5 group-hover:border-[#f4d799] group-hover:bg-[#1a1e4d]/70 group-hover:text-white"
                >
                  <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
