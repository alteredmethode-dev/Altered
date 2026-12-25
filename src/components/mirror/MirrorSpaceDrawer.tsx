import { Bookmark, Check, FileText, Plus, RotateCcw, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  MIRROR_CHAMBERS,
  type MirrorChamberId,
  type MirrorJourneyState,
} from '../../types/mirror';
import { MirrorImprintCard } from './MirrorImprintCard';

export type MirrorSpaceTab = 'progress' | 'insights' | 'notes' | 'imprint';

interface MirrorSpaceDrawerProps {
  open: boolean;
  initialTab?: MirrorSpaceTab;
  state: MirrorJourneyState;
  onClose: () => void;
  onJumpToChamber: (chamberId: MirrorChamberId) => void;
  onAddNote: (text: string) => void;
  onDeleteNote: (id: string) => void;
  onDeleteInsight: (id: string) => void;
  onResetAll: () => void;
}

export function MirrorSpaceDrawer({
  open,
  initialTab = 'progress',
  state,
  onClose,
  onJumpToChamber,
  onAddNote,
  onDeleteNote,
  onDeleteInsight,
  onResetAll,
}: MirrorSpaceDrawerProps) {
  const [tab, setTab] = useState<MirrorSpaceTab>(initialTab);
  const [noteDraft, setNoteDraft] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  if (!open) return null;

  const handleSaveNote = () => {
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    onAddNote(trimmed);
    setNoteDraft('');
  };

  const tabs: Array<{ id: MirrorSpaceTab; label: string; count?: number }> = [
    { id: 'progress', label: 'Průběh' },
    { id: 'insights', label: 'Myšlenky', count: state.insights.length },
    { id: 'notes', label: 'Poznámky', count: state.notes.length },
    { id: 'imprint', label: 'Otisk' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#040511]/72 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Soukromý prostor Skrze zrcadlo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[540px] flex-col border-l border-[#84A1A8]/28 bg-[#090c20]/96 text-[#f2eee6] shadow-[-24px_0_64px_rgba(2,3,12,0.82)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#84A1A8]/18 px-5 py-4 sm:px-6">
          <div>
            <p className="font-sans text-[0.66rem] font-medium tracking-[0.24em] text-[#84A1A8]">
              SOUKROMÝ PROSTOR
            </p>
            <h2 className="mt-0.5 font-display text-[1.45rem] font-normal tracking-[0.06em] text-[#f5f0e6]">
              Skrze zrcadlo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavřít soukromý prostor"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#d4dde3] transition-colors hover:border-[#84A1A8]/65 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/10 px-4 pt-3 sm:px-6">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`border-b-2 px-3 pb-2.5 font-sans text-[0.75rem] font-medium tracking-[0.08em] transition-colors cursor-pointer ${
                  active
                    ? 'border-[#84A1A8] text-[#f5f0e6]'
                    : 'border-transparent text-[#98a6b3] hover:text-[#dce5ea]'
                }`}
              >
                {t.label}
                {typeof t.count === 'number' && t.count > 0 && (
                  <span className="ml-1.5 text-[0.68rem] text-[#84A1A8]">{t.count}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="world-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {tab === 'progress' && (
            <div className="space-y-4">
              <p className="font-sans text-[0.82rem] font-light leading-relaxed text-[#b9c6cf]">
                Tvůj postup, poznámky i rozhovory se automaticky ukládají v tomto prohlížeči.
                Můžeš kdykoli zavřít a vrátit se přesně sem — bez čekání.
              </p>

              <div className="space-y-3 pt-2">
                {MIRROR_CHAMBERS.map((chamber) => {
                  const cs = state.chambers[chamber.id];
                  const isCurrent = state.activeChamber === chamber.id;
                  return (
                    <button
                      key={chamber.id}
                      type="button"
                      onClick={() => {
                        onJumpToChamber(chamber.id);
                        onClose();
                      }}
                      className={`w-full rounded-[3px] border p-4 text-left transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-[#84A1A8]/72 bg-[#141c31]/85'
                          : cs.completed
                          ? 'border-[#84A1A8]/35 bg-[#0f152a]/75 hover:border-[#84A1A8]/65'
                          : 'border-white/10 bg-[#0d1124]/60 hover:border-[#84A1A8]/45'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-sans text-[0.66rem] font-medium tracking-[0.22em] text-[#84A1A8]">
                            KOMNATA {chamber.roman}
                          </span>
                          <h3 className="mt-1 font-display text-[1.28rem] text-[#f5f0e6]">
                            {chamber.title} — <span className="italic text-[#c9d7db]">{chamber.subtitle}</span>
                          </h3>
                        </div>
                        {cs.completed ? (
                          <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#84A1A8]/60 bg-[#84A1A8]/18 text-[#c9dfe4]">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        ) : isCurrent ? (
                          <span className="font-sans text-[0.68rem] tracking-[0.14em] text-[#9ec0c7]">
                            AKTIVNÍ
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 font-sans text-[0.8rem] font-light text-[#a8b6c2]">
                        {chamber.promptHint}
                      </p>
                      <p className="mt-2.5 font-sans text-[0.7rem] text-[#84A1A8]">
                        {cs.userTurnCount > 0
                          ? `Uloženo zpráv: ${cs.messages.length} (pokračovat tam, kde jsi skončil/a)`
                          : 'Připraveno ke vstupu'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {(state.anchorQuote || state.chosenRole.name) && (
                <div className="mt-6 rounded-[3px] border border-[#84A1A8]/22 bg-[#0e1428]/70 p-4 space-y-3">
                  <p className="font-sans text-[0.66rem] font-medium tracking-[0.22em] text-[#84A1A8]">
                    ULOŽENÁ ROZHODNUTÍ
                  </p>
                  {state.anchorQuote && (
                    <div>
                      <p className="font-sans text-[0.7rem] text-[#95a8b3]">I. Klíčová věta</p>
                      <p className="mt-1 font-display text-[1.08rem] italic text-[#f2eee6]">
                        „{state.anchorQuote}“
                      </p>
                    </div>
                  )}
                  {state.chosenRole.name && (
                    <div className="border-t border-white/8 pt-2.5">
                      <p className="font-sans text-[0.7rem] text-[#95a8b3]">II. Vybraná role</p>
                      <p className="mt-1 font-sans text-[0.86rem] text-[#eef2f5]">
                        {state.chosenRole.name}
                      </p>
                      {(state.chosenRole.protects || state.chosenRole.costs) && (
                        <p className="mt-1 font-sans text-[0.78rem] font-light text-[#aebcc6]">
                          {state.chosenRole.protects && `Chrání: ${state.chosenRole.protects}`}
                          {state.chosenRole.protects && state.chosenRole.costs ? ' · ' : ''}
                          {state.chosenRole.costs && `Stojí: ${state.chosenRole.costs}`}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Reset local journey with inline confirmation */}
              <div className="mt-8 border-t border-white/10 pt-5">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 font-sans text-[0.74rem] text-[#98a6b3] transition-colors hover:text-[#e6b3a7] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Smazat uložený průběh a začít od nuly
                  </button>
                ) : (
                  <div className="rounded-[3px] border border-[#c98b7f]/40 bg-[#2a1520]/60 p-3.5">
                    <p className="font-sans text-[0.8rem] text-[#f3dad3]">
                      Opravdu smazat historii všech 4 komnat, poznámky i otisk v tomto prohlížeči?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          setConfirmReset(false);
                          onClose();
                        }}
                        className="rounded-[2px] border border-[#d69184]/70 bg-[#4c202a] px-3 py-1.5 font-sans text-[0.74rem] text-[#fbe9e4] cursor-pointer"
                      >
                        Ano, začít znovu
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-[2px] border border-white/15 bg-white/5 px-3 py-1.5 font-sans text-[0.74rem] text-[#cfd8e0] cursor-pointer"
                      >
                        Zrušit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'insights' && (
            <div className="space-y-4">
              <p className="font-sans text-[0.82rem] font-light leading-relaxed text-[#b9c6cf]">
                Věty, které sis během rozhovorů uložil/a ikonou záložky. Průvodce je vidí a vrací se k nim.
              </p>
              {state.insights.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[#84A1A8]/28 bg-[#0e1326]/55 p-6 text-center">
                  <Bookmark className="mx-auto h-5 w-5 text-[#84A1A8]/70" />
                  <p className="mt-2 font-sans text-[0.84rem] font-light text-[#a9b7c2]">
                    Zatím tu není žádná zachycená myšlenka. Klepni na záložku u kterékoli věty v rozhovoru.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {state.insights.map((ins) => (
                    <div
                      key={ins.id}
                      className="rounded-[3px] border border-[#84A1A8]/28 bg-[#10172b]/78 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-sans text-[0.65rem] font-medium tracking-[0.2em] text-[#84A1A8]">
                          KOMNATA {MIRROR_CHAMBERS[ins.chamberId - 1]?.roman} ·{' '}
                          {ins.source === 'user' ? 'TVÁ SLOVA' : 'ODRAZ'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteInsight(ins.id)}
                          aria-label="Odebrat myšlenku"
                          className="text-[#8e9da8] transition-colors hover:text-[#e6b3a7] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 font-display text-[1.08rem] italic leading-relaxed text-[#f2eee6]">
                        „{ins.text}“
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'notes' && (
            <div className="space-y-4">
              <div className="rounded-[3px] border border-[#84A1A8]/28 bg-[#0f162a]/80 p-4">
                <label
                  htmlFor="mirror-note-input"
                  className="font-sans text-[0.68rem] font-medium tracking-[0.2em] text-[#84A1A8]"
                >
                  NOVÁ OSOBNÍ POZNÁMKA
                </label>
                <textarea
                  id="mirror-note-input"
                  rows={3}
                  maxLength={600}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Napiš si cokoli, co chceš neztratit…"
                  className="mt-2.5 w-full resize-none rounded-[2px] border border-white/12 bg-[#080b1d]/85 p-3 font-sans text-[0.88rem] font-light text-[#f1ece2] placeholder:text-[#7e8d9a] focus:border-[#84A1A8]/70 focus:outline-none"
                />
                <div className="mt-2.5 flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    disabled={!noteDraft.trim()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/60 bg-[#162036] px-4 py-1.5 font-sans text-[0.74rem] font-medium tracking-[0.1em] text-[#edf3f5] transition-colors hover:border-[#84A1A8] disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Uložit poznámku
                  </button>
                </div>
              </div>

              {state.notes.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[#84A1A8]/25 bg-[#0e1326]/50 p-6 text-center">
                  <FileText className="mx-auto h-5 w-5 text-[#84A1A8]/65" />
                  <p className="mt-2 font-sans text-[0.84rem] font-light text-[#a9b7c2]">
                    Tvé poznámky zůstanou jen u tebe a průvodce se k nim může tiše vracet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {state.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-[3px] border border-white/10 bg-[#10152a]/72 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-sans text-[0.65rem] tracking-[0.18em] text-[#84A1A8]">
                          KOMNATA {MIRROR_CHAMBERS[note.chamberId - 1]?.roman} ·{' '}
                          {new Date(note.createdAt).toLocaleDateString('cs-CZ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          aria-label="Smazat poznámku"
                          className="text-[#8e9da8] transition-colors hover:text-[#e6b3a7] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap font-sans text-[0.88rem] font-light leading-relaxed text-[#e2e7ed]">
                        {note.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'imprint' && (
            <div>
              {state.imprint ? (
                <MirrorImprintCard
                  imprint={state.imprint}
                  anchorQuote={state.anchorQuote}
                  roleName={state.chosenRole.name}
                />
              ) : (
                <div className="rounded-[3px] border border-dashed border-[#84A1A8]/32 bg-[#0e1427]/65 p-7 text-center">
                  <Sparkles className="mx-auto h-5 w-5 text-[#84A1A8]/80" />
                  <p className="mt-3 font-display text-[1.22rem] text-[#f2eee6]">
                    Osobní otisk vznikne ve IV. komnatě
                  </p>
                  <p className="mt-2 font-sans text-[0.84rem] font-light leading-relaxed text-[#a8b6c2]">
                    Až projdeš rozhovorem a uzavřeš integraci, složí se sem trvalý otisk z tvých
                    vlastních slov a voleb.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
