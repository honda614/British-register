import { ArrowRight, Loader2, Volume2 } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  COMPARISON_PAIRS,
  VOICE_PROFILES,
  type RegisterStyle,
  type SpeakerRole,
} from '../data/learningContent';
import { fetchNeuralSpeechUrl, TTSServiceError } from '../services/ttsService';
import type { SectionId } from '../types/navigation';
import { TTSErrorBanner } from './TTSErrorBanner';

interface ComparePageProps {
  onNavigate: (section: SectionId) => void;
}

type CategoryFilter = 'all' | 'greetings' | 'requests' | 'grammar';

export function ComparePage({ onNavigate }: ComparePageProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const matchesFilter = (category: string): boolean => {
    if (filter === 'all') return true;
    const lower = category.toLowerCase();
    if (filter === 'greetings') {
      return (
        lower.includes('greeting') ||
        lower.includes('farewell') ||
        lower.includes('reassurance')
      );
    }
    if (filter === 'requests') {
      return (
        lower.includes('request') ||
        lower.includes('idiom') ||
        lower.includes('acknowledgement')
      );
    }
    return (
      lower.includes('grammar') ||
      lower.includes('transition') ||
      lower.includes('vocabulary') ||
      lower.includes('pronunciation')
    );
  };

  const filteredPairs = COMPARISON_PAIRS.filter((p) =>
    matchesFilter(p.category)
  );

  const handlePlayExpression = async (
    id: string,
    speaker: SpeakerRole,
    text: string,
    register: RegisterStyle
  ) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setTtsError(null);
    setLoadingId(id);

    try {
      const url = await fetchNeuralSpeechUrl(speaker, text, register);
      const audio = new Audio(url);
      audioRef.current = audio;
      setLoadingId(null);
      setPlayingId(id);

      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingId(null);
        }
      };
      audio.onerror = () => {
        setPlayingId(null);
        setTtsError({ message: 'Unable to play this audio sample.' });
      };
      await audio.play();
    } catch (err) {
      setLoadingId(null);
      setPlayingId(null);
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({
          message: 'Failed to load British neural speech audio.',
        });
      }
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Side-by-Side Register Comparison
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl">
          Compare Formal and Informal English
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          Examine all 11 core expression pairs side by side. Listen to both
          versions in natural British English and read why each phrase fits a
          casual or formal situation.
        </p>

        {/* Filter Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'all', label: 'All 11 Pairs' },
                { id: 'greetings', label: 'Greetings & Closings' },
                { id: 'requests', label: 'Requests & Idioms' },
                { id: 'grammar', label: 'Grammar & Vocabulary' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-slate-500 tabular-nums">
            Showing {filteredPairs.length} of {COMPARISON_PAIRS.length} pairs
          </span>
        </div>
      </div>

      {ttsError && (
        <div className="mt-6">
          <TTSErrorBanner
            error={ttsError.message}
            details={ttsError.details}
            onDismiss={() => setTtsError(null)}
          />
        </div>
      )}

      {/* Side-by-Side Table Header (Desktop) */}
      <div className="mt-8 hidden grid-cols-12 gap-6 px-6 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 md:grid">
        <div className="col-span-5">Informal English</div>
        <div className="col-span-5">Formal English</div>
        <div className="col-span-2 text-right">Focus Area</div>
      </div>

      {/* Comparison Rows with Explanations Underneath Each Pair */}
      <div className="space-y-4">
        {filteredPairs.map((pair, idx) => {
          const infAudioId = `${pair.id}-inf`;
          const frmAudioId = `${pair.id}-frm`;
          const speakerProfile = VOICE_PROFILES[pair.speakerSample];

          return (
            <article
              key={pair.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12 md:gap-6">
                {/* Informal Column */}
                <div className="md:col-span-5">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#0284C7] md:hidden">
                    Informal English
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-200/80 bg-[#EFF6FF]/60 px-4 py-3">
                    <span className="text-base font-semibold text-[#0F294A]">
                      {pair.informal}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handlePlayExpression(
                          infAudioId,
                          pair.speakerSample,
                          pair.informal,
                          'informal'
                        )
                      }
                      aria-label={`Hear informal expression: ${pair.informal}`}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        playingId === infAudioId
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-slate-300 bg-white text-[#0F294A] hover:border-[#2563EB]'
                      }`}
                    >
                      {loadingId === infAudioId ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      <span>{playingId === infAudioId ? 'Playing' : 'Hear'}</span>
                    </button>
                  </div>
                </div>

                {/* Formal Column */}
                <div className="md:col-span-5">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F294A] md:hidden">
                    Formal English
                  </p>
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3">
                    <span className="text-base font-semibold text-[#0F294A]">
                      {pair.formal}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        void handlePlayExpression(
                          frmAudioId,
                          pair.speakerSample,
                          pair.formal,
                          'formal'
                        )
                      }
                      aria-label={`Hear formal expression: ${pair.formal}`}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        playingId === frmAudioId
                          ? 'border-[#0F294A] bg-[#0F294A] text-white'
                          : 'border-slate-300 bg-white text-[#0F294A] hover:border-[#0F294A]'
                      }`}
                    >
                      {loadingId === frmAudioId ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Volume2 className="h-3.5 w-3.5" />
                      )}
                      <span>{playingId === frmAudioId ? 'Playing' : 'Hear'}</span>
                    </button>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-slate-500 md:col-span-2 md:flex-col md:items-end md:text-right">
                  <span className="font-medium text-[#0F294A]">
                    {pair.category}
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    Pair {String(idx + 1).padStart(2, '0')} · {speakerProfile.name}
                  </span>
                </div>
              </div>

              {/* Explanation underneath each pair */}
              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <p className="text-sm leading-relaxed text-slate-600">
                  <span className="font-semibold text-[#0F294A]">
                    When &amp; why:{' '}
                  </span>
                  {pair.explanation}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Next Step */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-lg font-semibold text-[#0F294A]">
            Hear these expressions in full context
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Listen to both full teacher–student conversations or test yourself
            in the interactive exercises.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('listening')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Listening Practice
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exercises')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
          >
            Practise in Exercises
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
