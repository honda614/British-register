import {
  ArrowLeftRight,
  BookOpen,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  FORMAL_CONVERSATION,
  FORMAL_CONVERSATION_TITLE,
  INFORMAL_CONVERSATION,
  INFORMAL_CONVERSATION_TITLE,
  VOICE_PROFILES,
  type DialogueTurn,
  type RegisterStyle,
} from '../data/learningContent';
import { fetchNeuralSpeechUrl, TTSServiceError } from '../services/ttsService';
import type { SectionId } from '../types/navigation';
import { TTSErrorBanner } from './TTSErrorBanner';

interface ConversationViewProps {
  mode: RegisterStyle;
  onNavigate: (section: SectionId) => void;
  onOpenListening: (mode: RegisterStyle) => void;
}

export function ConversationView({
  mode,
  onNavigate,
  onOpenListening,
}: ConversationViewProps) {
  const isInformal = mode === 'informal';
  const title = isInformal
    ? INFORMAL_CONVERSATION_TITLE
    : FORMAL_CONVERSATION_TITLE;
  const turns: DialogueTurn[] = isInformal
    ? INFORMAL_CONVERSATION
    : FORMAL_CONVERSATION;

  const [showNotes, setShowNotes] = useState(true);
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);
  const [loadingTurnId, setLoadingTurnId] = useState<string | null>(null);
  const [sequencePlaying, setSequencePlaying] = useState(false);
  const [sequencePaused, setSequencePaused] = useState(false);
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const seqCancelRef = useRef(false);
  const activeModeRef = useRef(mode);

  const stopAllPlayback = () => {
    seqCancelRef.current = true;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setActiveTurnId(null);
    setLoadingTurnId(null);
    setSequencePlaying(false);
    setSequencePaused(false);
  };

  useEffect(() => {
    activeModeRef.current = mode;
    stopAllPlayback();
    setTtsError(null);
    return () => {
      stopAllPlayback();
    };
  }, [mode]);

  const playSingleTurn = async (turn: DialogueTurn) => {
    stopAllPlayback();
    setTtsError(null);
    setLoadingTurnId(turn.id);
    try {
      const url = await fetchNeuralSpeechUrl(turn.speaker, turn.text, mode);
      if (activeModeRef.current !== mode) return;
      const audio = new Audio(url);
      audioRef.current = audio;
      setLoadingTurnId(null);
      setActiveTurnId(turn.id);

      audio.onended = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setActiveTurnId(null);
        }
      };
      audio.onerror = () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setActiveTurnId(null);
          setTtsError({
            message: 'Audio playback failed for this dialogue line.',
          });
        }
      };
      await audio.play();
    } catch (err) {
      setLoadingTurnId(null);
      setActiveTurnId(null);
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({
          message: 'Failed to generate British neural speech.',
        });
      }
    }
  };

  const playSequenceFrom = async (startIndex: number) => {
    stopAllPlayback();
    seqCancelRef.current = false;
    setTtsError(null);
    setSequencePlaying(true);
    setSequencePaused(false);

    // Prefetch ahead gently
    const prefetchTurn = (idx: number) => {
      if (idx < turns.length) {
        const t = turns[idx];
        void fetchNeuralSpeechUrl(t.speaker, t.text, mode).catch(() => {});
      }
    };

    for (let i = startIndex; i < turns.length; i += 1) {
      if (seqCancelRef.current || activeModeRef.current !== mode) break;

      const turn = turns[i];
      prefetchTurn(i + 1);
      prefetchTurn(i + 2);

      setLoadingTurnId(turn.id);
      let url: string;
      try {
        url = await fetchNeuralSpeechUrl(turn.speaker, turn.text, mode);
      } catch (err) {
        setLoadingTurnId(null);
        setSequencePlaying(false);
        setActiveTurnId(null);
        if (err instanceof TTSServiceError) {
          setTtsError({ message: err.message, details: err.details });
        } else {
          setTtsError({
            message: 'Failed to generate British neural speech.',
          });
        }
        return;
      }

      if (seqCancelRef.current || activeModeRef.current !== mode) break;
      setLoadingTurnId(null);
      setActiveTurnId(turn.id);

      const finished = await new Promise<boolean>((resolve) => {
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.onended = () => {
          resolve(true);
        };
        audio.onerror = () => {
          setTtsError({
            message: 'Playback encountered an audio decoding error.',
          });
          resolve(false);
        };
        audio.play().catch((playErr) => {
          setTtsError({
            message: 'Browser blocked audio playback. Please click Play again.',
            details: playErr instanceof Error ? playErr.message : undefined,
          });
          resolve(false);
        });
      });

      if (!finished || seqCancelRef.current) break;

      if (i + 1 < turns.length) {
        const nextTurn = turns[i + 1];
        const pauseMs = nextTurn.speaker !== turn.speaker ? 460 : 240;
        await new Promise<void>((resolve) => {
          pauseTimerRef.current = window.setTimeout(() => {
            pauseTimerRef.current = null;
            resolve();
          }, pauseMs);
        });
      }
    }

    if (!seqCancelRef.current) {
      setSequencePlaying(false);
      setActiveTurnId(null);
      setSequencePaused(false);
    }
  };

  const handleTogglePauseSequence = () => {
    if (!sequencePlaying) return;
    const audio = audioRef.current;
    if (!audio) return;

    if (sequencePaused) {
      void audio.play();
      setSequencePaused(false);
    } else {
      audio.pause();
      setSequencePaused(true);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            {isInformal
              ? 'Section 01 · Informal English Dialogue'
              : 'Section 02 · Formal English Dialogue'}
          </p>

          <button
            type="button"
            onClick={() => onNavigate(isInformal ? 'formal' : 'informal')}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F294A] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] whitespace-nowrap shrink-0"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#2563EB]" />
            Switch to {isInformal ? 'Formal' : 'Informal'} Conversation
          </button>
        </div>

        <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          {isInformal
            ? 'Read this authentic everyday classroom conversation between a teacher and a student. Notice the natural contractions, casual idioms, phrasal verbs, and warm tone.'
            : 'Read the complete formal version of the same teacher–student conversation. Notice the polite modal requests, complete verb forms, and structured academic vocabulary.'}
        </p>

        {/* Action Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-3">
            {!sequencePlaying ? (
              <button
                type="button"
                onClick={() => void playSequenceFrom(0)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4" />
                Play Full Conversation
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleTogglePauseSequence}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  {sequencePaused ? (
                    <>
                      <Play className="h-4 w-4" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={stopAllPlayback}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <Square className="h-3.5 w-3.5" />
                  Stop
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                stopAllPlayback();
                onOpenListening(mode);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] whitespace-nowrap shrink-0"
            >
              <Headphones className="h-4 w-4 text-[#2563EB]" />
              Open in Listening Player
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowNotes((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showNotes
                ? 'border-[#2563EB] bg-[#EFF6FF] text-[#0F294A]'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            {showNotes ? 'Hide Register Notes' : 'Show Register Notes'}
          </button>
        </div>

        {/* Voice Cast Reference */}
        <div className="mt-4 flex flex-wrap items-center gap-6 text-xs text-slate-600">
          <span>
            <strong className="font-semibold text-[#0F294A]">Teacher:</strong>{' '}
            {VOICE_PROFILES.teacher.name} ({VOICE_PROFILES.teacher.accent})
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="font-semibold text-[#0F294A]">Student:</strong>{' '}
            {VOICE_PROFILES.student.name} ({VOICE_PROFILES.student.accent})
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {turns.length} dialogue turns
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

      {/* Dialogue Stream */}
      <div className="mt-8 space-y-4">
        {turns.map((turn) => {
          const isTeacher = turn.speaker === 'teacher';
          const voice = VOICE_PROFILES[turn.speaker];
          const isActive = activeTurnId === turn.id;
          const isLoading = loadingTurnId === turn.id;

          return (
            <article
              key={turn.id}
              className={`rounded-xl border p-5 transition-colors ${
                isActive
                  ? 'border-[#2563EB] bg-[#EFF6FF]/65'
                  : isTeacher
                    ? 'border-slate-200 bg-white'
                    : 'border-slate-200 bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src={voice.avatar}
                    alt={`${turn.speakerLabel} (${voice.name})`}
                    referrerPolicy="no-referrer"
                    className="mt-0.5 h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-semibold ${
                          isTeacher ? 'text-[#0F294A]' : 'text-[#0284C7]'
                        }`}
                      >
                        {turn.speakerLabel}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-500">
                        {voice.name} (British {isTeacher ? 'Female' : 'Male'})
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-slate-400 tabular-nums">
                        #{String(turn.index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <p className="mt-2 text-base leading-relaxed text-[#0F172A]">
                      {turn.text}
                    </p>

                    {showNotes && turn.registerNote && (
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                        <span className="font-semibold text-[#0F294A]">
                          Language note:{' '}
                        </span>
                        {turn.registerNote}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void playSingleTurn(turn)}
                  aria-label={`Listen to ${turn.speakerLabel} turn ${turn.index + 1}`}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#2563EB] bg-[#2563EB] text-white'
                      : 'border-slate-300 bg-white text-[#0F294A] hover:border-[#2563EB] hover:text-[#2563EB]'
                  }`}
                >
                  {isLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : isActive ? (
                    <RotateCcw className="h-3.5 w-3.5" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {isLoading ? 'Loading' : isActive ? 'Replay' : 'Listen'}
                  </span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6">
        <div>
          <h2 className="text-lg font-semibold text-[#0F294A]">
            Ready to compare or test your understanding?
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Examine expressions side by side or practise with interactive
            exercises.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Compare Expressions
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exercises')}
            className="inline-flex min-h-[40px] items-center rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
          >
            Go to Exercises
          </button>
        </div>
      </div>
    </div>
  );
}
