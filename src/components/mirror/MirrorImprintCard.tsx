import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import type { MirrorImprint } from '../../types/mirror';

interface MirrorImprintCardProps {
  imprint: MirrorImprint;
  anchorQuote?: string;
  roleName?: string;
}

const SECTIONS: Array<{
  key: keyof Pick<
    MirrorImprint,
    | 'wordsOverTime'
    | 'rolesAndCost'
    | 'underTheGlass'
    | 'acceptedVsRejected'
    | 'capturedConnections'
    | 'quietAnchor'
  >;
  label: string;
}> = [
  { key: 'wordsOverTime', label: 'Tvá slova v čase' },
  { key: 'rolesAndCost', label: 'Role a jejich cena' },
  { key: 'underTheGlass', label: 'Co bylo pod sklem' },
  { key: 'acceptedVsRejected', label: 'Co jsi přijal/a a co odmítl/a' },
  { key: 'capturedConnections', label: 'Zachycené myšlenky a souvislosti' },
  { key: 'quietAnchor', label: 'Jedna tichá kotva do reality' },
];

export function MirrorImprintCard({ imprint, anchorQuote, roleName }: MirrorImprintCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const lines = [
      'SKRZE ZRCADLO — Osobní otisk',
      '',
      ...SECTIONS.flatMap((s) => [s.label.toUpperCase(), imprint[s.key] || '—', '']),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard may be restricted in some mobile WebViews
    }
  };

  return (
    <article className="rounded-[4px] border border-[#84A1A8]/35 bg-[#0c1024]/88 p-6 shadow-[0_24px_64px_rgba(3,4,14,0.72)] backdrop-blur-md sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#84A1A8]/22 pb-5">
        <div>
          <p className="font-sans text-[0.68rem] font-medium tracking-[0.26em] text-[#84A1A8]">
            SKRZE ZRCADLO · OSOBNÍ OTISK
          </p>
          <h2 className="mt-2 font-display text-[1.85rem] sm:text-[2.15rem] font-light leading-tight text-[#f5f0e6]">
            Co zůstává za sklem
          </h2>
          {(anchorQuote || roleName) && (
            <div className="mt-3 space-y-1 font-display text-[1rem] italic text-[#b9cbd0]/90">
              {anchorQuote && <p>„{anchorQuote}“</p>}
              {roleName && <p className="font-sans text-[0.76rem] not-italic tracking-[0.06em] text-[#84A1A8]">Role: {roleName}</p>}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-[2px] border border-[#84A1A8]/40 bg-[#121830]/80 px-3.5 py-1.5 font-sans text-[0.72rem] font-medium tracking-[0.1em] text-[#dce6e9] transition-colors hover:border-[#84A1A8] hover:text-white cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#a7d4cf]" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Zkopírováno' : 'Zkopírovat otisk'}</span>
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {SECTIONS.map((section) => {
          const isAnchor = section.key === 'quietAnchor';
          return (
            <div
              key={section.key}
              className={
                isAnchor
                  ? 'rounded-[3px] border border-[#84A1A8]/38 bg-[#121b2d]/72 p-4 sm:p-5'
                  : 'border-b border-white/8 pb-5 last:border-b-0 last:pb-0'
              }
            >
              <h3 className="font-sans text-[0.68rem] font-medium uppercase tracking-[0.22em] text-[#9eb6bc]">
                {section.label}
              </h3>
              <p
                className={
                  isAnchor
                    ? 'mt-2.5 font-display text-[1.18rem] italic leading-relaxed text-[#f6f1e7]'
                    : 'mt-2 font-sans text-[0.94rem] font-light leading-[1.78] text-[#e0e6ee]'
                }
              >
                {imprint[section.key] || '—'}
              </p>
            </div>
          );
        })}
      </div>
    </article>
  );
}
