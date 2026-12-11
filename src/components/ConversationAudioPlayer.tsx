import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  VOICE_PROFILES,
  type DialogueTurn,
  type RegisterStyle,
} from '../data/learningContent';
import {
  fetchNeuralSpeechUrl,
  formatSeconds,
  getAudioDuration,
  TTSServiceError,
} from '../services/ttsService';
import { TTSErrorBanner } from './TTSErrorBanner';

interface ConversationAudioPlayerProps {
  title: string;
  register: RegisterStyle;
  turns: DialogueTurn[];
  showTranscript?: boolean;
  compact?: boolean;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5] as const;
type PlaybackSpeed = (typeof SPEED_OPTIONS)[number];

const FALLBACK_ESTIMATED_SECONDS = 3.2;

function getPauseMsBetween(
  currentTurn: DialogueTurn,
  nextTurn: DialogueTurn | undefined,
  speed: PlaybackSpeed
): number {
  if (!nextTurn) return 0;
  const base = currentTurn.speaker !== nextTurn.speaker ? 480 : 250;
  return Math.round(base / speed);
}

export function ConversationAudioPlayer({
  title,
  register,
  turns,
  showTranscript = true,
  compact = false,
}: ConversationAudioPlayerProps) {
  const [status, setStatus] = useState<
    'idle' | 'loading' | 'playing' | 'paused'
  >('idle');
  const [activeTurnIndex, setActiveTurnIndex] = useState<number | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackSpeed>(1);
  const [autoScroll, setAutoScroll] = useState(true);
  const [turnUrls, setTurnUrls] = useState<Record<number, string>>({});
  const [turnDurations, setTurnDurations] = useState<Record<number, number>>(
    {}
  );
  const [currentTurnElapsed, setCurrentTurnElapsed] = useState(0);
  const [singlePlayingIndex, setSinglePlayingIndex] = useState<number | null>(
    null
  );
  const [singleLoadingIndex, setSingleLoadingIndex] = useState<number | null>(
    null
  );
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const pauseAdvanceIndexRef = useRef<number | null>(null);
  const statusRef = useRef(status);
  const speedRef = useRef<PlaybackSpeed>(playbackSpeed);
  const sessionIdRef = useRef(0);
  const turnRefs = useRef<Record<number, HTMLElement | null>>({});

  statusRef.current = status;
  speedRef.current = playbackSpeed;

  const turnUrlsRef = useRef(turnUrls);
  turnUrlsRef.current = turnUrls;

  // Reset player cleanly whenever conversation register changes
  const stopPlayback = useCallback(() => {
    sessionIdRef.current += 1;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    pauseAdvanceIndexRef.current = null;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setStatus('idle');
    setActiveTurnIndex(null);
    setCurrentTurnElapsed(0);
    setSinglePlayingIndex(null);
    setSingleLoadingIndex(null);
  }, []);

  useEffect(() => {
    stopPlayback();
    setTurnUrls({});
    setTurnDurations({});
    setTtsError(null);
    return () => {
      stopPlayback();
    };
  }, [register, turns, stopPlayback]);

  // Update active audio playbackRate immediately when user switches speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  // Auto-scroll active sentence into view
  useEffect(() => {
    if (activeTurnIndex === null || !autoScroll) return;
    const el = turnRefs.current[activeTurnIndex];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeTurnIndex, autoScroll]);

  const ensureTurnLoaded = useCallback(
    async (index: number, sessionSnapshot: number): Promise<string> => {
      const existing = turnUrlsRef.current[index];
      if (existing) return existing;

      const turn = turns[index];
      const url = await fetchNeuralSpeechUrl(turn.speaker, turn.text, register);
      const duration = await getAudioDuration(url);

      if (sessionIdRef.current === sessionSnapshot) {
        setTurnUrls((prev) => ({ ...prev, [index]: url }));
        setTurnDurations((prev) => ({ ...prev, [index]: duration }));
      }
      return url;
    },
    [turns, register]
  );

  // Background prefetcher so turns play with natural pauses and zero gaps
  const prefetchConversationTurns = useCallback(
    async (startFrom: number, sessionSnapshot: number) => {
      const queue: number[] = [];
      for (let i = startFrom; i < turns.length; i += 1) {
        if (!turnUrlsRef.current[i]) queue.push(i);
      }

      const workers = Array.from({ length: 3 }, async () => {
        while (queue.length > 0) {
          if (sessionIdRef.current !== sessionSnapshot) return;
          const idx = queue.shift();
          if (idx === undefined) return;
          try {
            await ensureTurnLoaded(idx, sessionSnapshot);
          } catch {
            // Errors are handled explicitly on active playback turn
            return;
          }
        }
      });

      await Promise.all(workers);
    },
    [turns.length, ensureTurnLoaded]
  );

  const playTurnInConversation = useCallback(
    async (
      index: number,
      seekOffsetSeconds: number,
      sessionSnapshot: number
    ) => {
      if (sessionIdRef.current !== sessionSnapshot) return;
      if (index >= turns.length) {
        stopPlayback();
        return;
      }

      setTtsError(null);
      setActiveTurnIndex(index);
      setStatus('loading');
      setCurrentTurnElapsed(seekOffsetSeconds);

      let url: string;
      try {
        url = await ensureTurnLoaded(index, sessionSnapshot);
      } catch (err) {
        if (sessionIdRef.current !== sessionSnapshot) return;
        stopPlayback();
        if (err instanceof TTSServiceError) {
          setTtsError({ message: err.message, details: err.details });
        } else {
          setTtsError({
            message:
              'Unable to synthesize British neural audio for this conversation.',
          });
        }
        return;
      }

      if (sessionIdRef.current !== sessionSnapshot) return;

      const audio = new Audio(url);
      audio.playbackRate = speedRef.current;
      audioRef.current = audio;

      if (seekOffsetSeconds > 0) {
        audio.currentTime = seekOffsetSeconds;
      }

      audio.ontimeupdate = () => {
        if (sessionIdRef.current === sessionSnapshot) {
          setCurrentTurnElapsed(audio.currentTime);
        }
      };

      audio.onended = () => {
        if (sessionIdRef.current !== sessionSnapshot) return;
        audioRef.current = null;
        const nextIndex = index + 1;
        if (nextIndex >= turns.length) {
          stopPlayback();
          return;
        }

        const pauseMs = getPauseMsBetween(
          turns[index],
          turns[nextIndex],
          speedRef.current
        );
        pauseAdvanceIndexRef.current = nextIndex;
        pauseTimerRef.current = window.setTimeout(() => {
          pauseTimerRef.current = null;
          pauseAdvanceIndexRef.current = null;
          if (
            sessionIdRef.current === sessionSnapshot &&
            statusRef.current === 'playing'
          ) {
            void playTurnInConversation(nextIndex, 0, sessionSnapshot);
          }
        }, pauseMs);
      };

      audio.onerror = () => {
        if (sessionIdRef.current !== sessionSnapshot) return;
        stopPlayback();
        setTtsError({
          message: 'Audio decoding failed during playback. Please retry.',
        });
      };

      try {
        setStatus('playing');
        await audio.play();
      } catch (playErr) {
        if (sessionIdRef.current !== sessionSnapshot) return;
        stopPlayback();
        setTtsError({
          message: 'Audio playback was blocked by the browser. Click Play to resume.',
          details: playErr instanceof Error ? playErr.message : undefined,
        });
      }
    },
    [turns, ensureTurnLoaded, stopPlayback]
  );

  const handlePlayFull = async (startAt = 0, offsetSeconds = 0) => {
    stopPlayback();
    const sessionSnapshot = sessionIdRef.current;
    void prefetchConversationTurns(startAt + 1, sessionSnapshot);
    await playTurnInConversation(startAt, offsetSeconds, sessionSnapshot);
  };

  const handlePause = () => {
    if (status !== 'playing') return;
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setStatus('paused');
  };

  const handleResume = async () => {
    if (status !== 'paused') return;
    const sessionSnapshot = sessionIdRef.current;

    if (pauseAdvanceIndexRef.current !== null) {
      const nextIdx = pauseAdvanceIndexRef.current;
      pauseAdvanceIndexRef.current = null;
      await playTurnInConversation(nextIdx, 0, sessionSnapshot);
      return;
    }

    if (audioRef.current) {
      setStatus('playing');
      try {
        await audioRef.current.play();
      } catch {
        setTtsError({
          message: 'Could not resume audio playback. Please click Play.',
        });
        setStatus('paused');
      }
    }
  };

  const handleReplaySingleSentence = async (index: number) => {
    stopPlayback();
    const sessionSnapshot = sessionIdRef.current;
    setTtsError(null);
    setSingleLoadingIndex(index);
    setActiveTurnIndex(index);

    try {
      const url = await ensureTurnLoaded(index, sessionSnapshot);
      if (sessionIdRef.current !== sessionSnapshot) return;

      const audio = new Audio(url);
      audio.playbackRate = speedRef.current;
      audioRef.current = audio;

      setSingleLoadingIndex(null);
      setSinglePlayingIndex(index);

      audio.ontimeupdate = () => {
        if (sessionIdRef.current === sessionSnapshot) {
          setCurrentTurnElapsed(audio.currentTime);
        }
      };
      audio.onended = () => {
        if (sessionIdRef.current === sessionSnapshot) {
          audioRef.current = null;
          setSinglePlayingIndex(null);
          setActiveTurnIndex(null);
          setCurrentTurnElapsed(0);
        }
      };
      audio.onerror = () => {
        if (sessionIdRef.current === sessionSnapshot) {
          audioRef.current = null;
          setSinglePlayingIndex(null);
          setActiveTurnIndex(null);
          setTtsError({
            message: 'Unable to replay this sentence audio.',
          });
        }
      };

      await audio.play();
    } catch (err) {
      if (sessionIdRef.current !== sessionSnapshot) return;
      setSingleLoadingIndex(null);
      setSinglePlayingIndex(null);
      setActiveTurnIndex(null);
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({
          message: 'Unable to generate British neural speech for this sentence.',
        });
      }
    }
  };

  // Compute timeline metrics (current time, total duration, turn offsets)
  const timeline = useMemo(() => {
    let cumulative = 0;
    const offsets: number[] = [];
    const durations: number[] = [];

    for (let i = 0; i < turns.length; i += 1) {
      offsets.push(cumulative);
      const dur = turnDurations[i] ?? FALLBACK_ESTIMATED_SECONDS;
      durations.push(dur);
      const pauseSec =
        i + 1 < turns.length
          ? (turns[i].speaker !== turns[i + 1].speaker ? 0.48 : 0.25)
          : 0;
      cumulative += dur + pauseSec;
    }

    return {
      offsets,
      durations,
      totalDuration: cumulative,
      loadedCount: Object.keys(turnDurations).length,
    };
  }, [turns, turnDurations]);

  const currentPlaybackTime = useMemo(() => {
    if (activeTurnIndex === null) return 0;
    const base = timeline.offsets[activeTurnIndex] ?? 0;
    const turnDur = timeline.durations[activeTurnIndex] ?? FALLBACK_ESTIMATED_SECONDS;
    return Math.min(
      timeline.totalDuration,
      base + Math.min(currentTurnElapsed, turnDur)
    );
  }, [activeTurnIndex, currentTurnElapsed, timeline]);

  const progressPercent =
    timeline.totalDuration > 0
      ? Math.min(100, (currentPlaybackTime / timeline.totalDuration) * 100)
      : 0;

  const handleSeekBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetSec = ratio * timeline.totalDuration;

    let targetIndex = 0;
    let offsetInside = 0;
    for (let i = 0; i < turns.length; i += 1) {
      const start = timeline.offsets[i];
      const dur = timeline.durations[i];
      if (targetSec >= start && targetSec <= start + dur) {
        targetIndex = i;
        offsetInside = Math.max(0, targetSec - start);
        break;
      }
      if (targetSec > start + dur) {
        targetIndex = Math.min(turns.length - 1, i + 1);
      }
    }

    void handlePlayFull(targetIndex, offsetInside);
  };

  const activeTurn =
    activeTurnIndex !== null ? turns[activeTurnIndex] : undefined;

  return (
    <div className="space-y-6">
      {/* Main Audio Player Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              {register === 'informal'
                ? 'Option A · Informal Conversation Audio'
                : 'Option B · Formal Conversation Audio'}
            </p>
            <h2 className="mt-1 font-editorial text-xl font-bold text-[#0F294A] sm:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Teacher: {VOICE_PROFILES.teacher.name} (en-GB-SoniaNeural) · Student:{' '}
              {VOICE_PROFILES.student.name} (en-GB-RyanNeural)
            </p>
          </div>

          {/* Playback Speed Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Speed</span>
            <div
              role="group"
              aria-label="Playback speed"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`min-h-[32px] rounded-md px-2.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                    playbackSpeed === spd
                      ? 'bg-[#0F294A] text-white'
                      : 'text-slate-600 hover:text-[#0F294A]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transport Controls & Progress Bar */}
        <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
          {/* Interactive Progress Bar */}
          <div>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Audio playback progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(timeline.totalDuration)}
              aria-valuenow={Math.round(currentPlaybackTime)}
              onClick={handleSeekBarClick}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' && activeTurnIndex !== null) {
                  void handlePlayFull(
                    Math.min(turns.length - 1, activeTurnIndex + 1),
                    0
                  );
                } else if (e.key === 'ArrowLeft' && activeTurnIndex !== null) {
                  void handlePlayFull(Math.max(0, activeTurnIndex - 1), 0);
                }
              }}
              className="group relative h-3 w-full cursor-pointer overflow-hidden rounded-full bg-slate-200"
            >
              <div
                className="h-full rounded-full bg-[#2563EB] transition-[width] duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="font-mono tabular-nums">
                {formatSeconds(currentPlaybackTime)} /{' '}
                {timeline.loadedCount < turns.length ? '~' : ''}
                {formatSeconds(timeline.totalDuration)}
              </span>

              <span className="text-slate-500">
                {status === 'loading' && activeTurn
                  ? `Synthesizing ${activeTurn.speakerLabel} (${VOICE_PROFILES[activeTurn.speaker].name})...`
                  : activeTurn
                    ? `Speaking turn ${activeTurn.index + 1} of ${turns.length}: ${activeTurn.speakerLabel}`
                    : timeline.loadedCount > 0
                      ? `Audio ready: ${timeline.loadedCount}/${turns.length} turns cached`
                      : 'Press Play to stream British neural voices'}
              </span>
            </div>
          </div>

          {/* Primary Transport Buttons: Play, Pause, Resume, Stop */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handlePlayFull(0, 0)}
                disabled={status === 'playing' || status === 'loading'}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {status === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                Play Conversation
              </button>

              <button
                type="button"
                onClick={handlePause}
                disabled={status !== 'playing'}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Pause className="h-4 w-4" />
                Pause
              </button>

              <button
                type="button"
                onClick={() => void handleResume()}
                disabled={status !== 'paused'}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 text-[#2563EB]" />
                Resume
              </button>

              <button
                type="button"
                onClick={stopPlayback}
                disabled={status === 'idle' && singlePlayingIndex === null}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
              >
                <Square className="h-3.5 w-3.5" />
                Stop
              </button>
            </div>

            {showTranscript && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={autoScroll}
                  onChange={(e) => setAutoScroll(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                />
                Auto-scroll to active sentence
              </label>
            )}
          </div>
        </div>
      </div>

      {ttsError && (
        <TTSErrorBanner
          error={ttsError.message}
          details={ttsError.details}
          onRetry={() =>
            void handlePlayFull(activeTurnIndex ?? 0, 0)
          }
          onDismiss={() => setTtsError(null)}
        />
      )}

      {/* Synced Transcript with Sentence Highlighting & Individual Replay */}
      {showTranscript && (
        <div
          className={`space-y-3 ${
            compact ? 'max-h-[460px] overflow-y-auto pr-1' : ''
          }`}
        >
          {turns.map((turn, idx) => {
            const isTeacher = turn.speaker === 'teacher';
            const voice = VOICE_PROFILES[turn.speaker];
            const isHighlighted = activeTurnIndex === idx;
            const isSingleLoading = singleLoadingIndex === idx;
            const isSinglePlaying = singlePlayingIndex === idx;

            return (
              <article
                key={turn.id}
                ref={(el) => {
                  turnRefs.current[idx] = el;
                }}
                className={`rounded-xl border p-4 sm:p-5 transition-colors ${
                  isHighlighted
                    ? 'border-[#2563EB] bg-[#EFF6FF] shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3 min-w-0">
                    <img
                      src={voice.avatar}
                      alt={`${turn.speakerLabel} (${voice.name})`}
                      referrerPolicy="no-referrer"
                      className="mt-0.5 h-9 w-9 shrink-0 rounded-full border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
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
                        <span className="text-slate-500">{voice.name}</span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isHighlighted && (
                          <>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span className="font-semibold text-[#2563EB]">
                              {status === 'paused' ? 'Paused' : 'Now Speaking'}
                            </span>
                          </>
                        )}
                      </div>

                      <p
                        className={`mt-1.5 text-[15px] leading-relaxed ${
                          isHighlighted
                            ? 'font-medium text-[#0F294A]'
                            : 'text-slate-800'
                        }`}
                      >
                        {turn.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-start">
                    <button
                      type="button"
                      onClick={() => void handleReplaySingleSentence(idx)}
                      aria-label={`Replay sentence ${idx + 1}`}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        isSinglePlaying
                          ? 'border-[#2563EB] bg-[#2563EB] text-white'
                          : 'border-slate-300 bg-white text-[#0F294A] hover:border-[#2563EB]'
                      }`}
                    >
                      {isSingleLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      Replay
                    </button>

                    <button
                      type="button"
                      onClick={() => void handlePlayFull(idx, 0)}
                      aria-label={`Play conversation from sentence ${idx + 1}`}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0F294A] hover:text-[#0F294A] whitespace-nowrap"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      From here
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
