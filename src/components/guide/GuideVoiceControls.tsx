import { Loader2, Mic, Square, Volume2, VolumeX } from 'lucide-react';

export type GuideVoiceMode = 'female' | 'male' | 'off';

interface GuideVoiceControlsProps {
  voiceMode: GuideVoiceMode;
  onChangeVoiceMode: (mode: GuideVoiceMode) => void;
  isSpeaking?: boolean;
  isSynthesizing?: boolean;
  onStopSpeech?: () => void;
  isRecording?: boolean;
  isTranscribing?: boolean;
  onToggleRecording?: () => void;
}

/**
 * Clean voice and microphone controls for the ALTERED guide with no
 * descriptive taglines under either voice, allowing any visitor to pick freely.
 */
export function GuideVoiceControls({
  voiceMode,
  onChangeVoiceMode,
  isSpeaking = false,
  isSynthesizing = false,
  onStopSpeech,
  isRecording = false,
  isTranscribing = false,
  onToggleRecording,
}: GuideVoiceControlsProps) {
  const buttonBase =
    'inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-[2px] border px-2.5 py-1.5 font-sans text-[0.71rem] font-medium tracking-[0.06em] transition-all duration-200 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80';

  return (
    <div
      aria-label="Ovládání hlasu a mikrofonu průvodce ALTERED"
      className="shrink-0 rounded-[2px] border border-[#e5c685]/16 bg-[#0d0f2a]/78 px-3 py-2 backdrop-blur-sm sm:px-4 sm:py-2.5"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 sm:mb-2">
        <span className="font-sans text-[0.66rem] font-medium tracking-[0.2em] text-[#c8d0e4]">
          HLAS
        </span>

        {isRecording ? (
          <span className="inline-flex items-center gap-1.5 font-sans text-[0.68rem] text-[#f5b4a2]">
            <span className="h-2 w-2 rounded-full bg-[#e87f6d] animate-pulse" aria-hidden="true" />
            Nahrávám…
          </span>
        ) : isTranscribing ? (
          <span className="inline-flex items-center gap-1.5 font-sans text-[0.68rem] text-[#8fe0dc]">
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            Přepisuji…
          </span>
        ) : isSynthesizing ? (
          <span className="inline-flex items-center gap-1.5 font-sans text-[0.68rem] text-[#8fe0dc]">
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            Načítám hlas…
          </span>
        ) : isSpeaking ? (
          <button
            type="button"
            onClick={onStopSpeech}
            className="inline-flex items-center gap-1.5 font-sans text-[0.68rem] text-[#f4d493] transition-colors hover:text-white cursor-pointer"
          >
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            Zastavit
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
        <button
          type="button"
          onClick={() => onChangeVoiceMode('female')}
          aria-pressed={voiceMode === 'female'}
          className={`${buttonBase} ${
            voiceMode === 'female'
              ? 'border-[#dfc184]/85 bg-[#1f204e] text-[#fae9c6] shadow-[0_0_16px_rgba(223,193,132,0.2)]'
              : 'border-white/12 bg-[#131636]/70 text-[#cfd6e8] hover:border-[#dfc184]/45 hover:text-white'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Ženský hlas</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeVoiceMode('male')}
          aria-pressed={voiceMode === 'male'}
          className={`${buttonBase} ${
            voiceMode === 'male'
              ? 'border-[#dfc184]/85 bg-[#1f204e] text-[#fae9c6] shadow-[0_0_16px_rgba(223,193,132,0.2)]'
              : 'border-white/12 bg-[#131636]/70 text-[#cfd6e8] hover:border-[#dfc184]/45 hover:text-white'
          }`}
        >
          <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Mužský hlas</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onStopSpeech?.();
            onChangeVoiceMode('off');
          }}
          aria-pressed={voiceMode === 'off'}
          className={`${buttonBase} ${
            voiceMode === 'off'
              ? 'border-[#7fdcd7]/60 bg-[#12263e]/85 text-[#dcf7f5]'
              : 'border-white/12 bg-[#131636]/70 text-[#cfd6e8] hover:border-white/30 hover:text-white'
          }`}
        >
          <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Bez zvuku</span>
        </button>

        <button
          type="button"
          onClick={onToggleRecording}
          disabled={isTranscribing}
          aria-pressed={isRecording}
          aria-label={isRecording ? 'Ukončit nahrávání mikrofonu' : 'Spustit hlasový vstup'}
          className={`${buttonBase} disabled:opacity-60 disabled:cursor-wait ${
            isRecording
              ? 'border-[#e87f6d]/85 bg-[#3c1b29]/90 text-[#fde4dc] shadow-[0_0_18px_rgba(232,127,109,0.28)]'
              : 'border-white/16 bg-[#131636]/75 text-[#d7dcef] hover:border-[#7fdcd7]/65 hover:text-white'
          }`}
        >
          {isTranscribing ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
          ) : isRecording ? (
            <Square className="h-3 w-3 shrink-0" aria-hidden="true" />
          ) : (
            <Mic className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isRecording ? 'Zastavit' : 'Mikrofon'}</span>
        </button>
      </div>
    </div>
  );
}
