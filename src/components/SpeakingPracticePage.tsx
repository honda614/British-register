import {
  AlertCircle,
  Loader2,
  Mic,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SPEAKING_PROMPTS,
  VOICE_PROFILES,
  type RegisterStyle,
} from '../data/learningContent';
import {
  fetchNeuralSpeechUrl,
  formatSeconds,
  TTSServiceError,
} from '../services/ttsService';
import { TTSErrorBanner } from './TTSErrorBanner';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function SpeakingPracticePage() {
  const [filter, setFilter] = useState<'all' | RegisterStyle>('all');
  const [selectedPromptId, setSelectedPromptId] = useState(
    SPEAKING_PROMPTS[0].id
  );
  const [modelSpeed, setModelSpeed] = useState<0.75 | 1>(1);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelPlaying, setModelPlaying] = useState(false);

  const [recordingState, setRecordingState] = useState<'idle' | 'recording'>(
    'idle'
  );
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [playingUserRecording, setPlayingUserRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [micError, setMicError] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const speechRecSupported = useMemo(
    () => getSpeechRecognitionCtor() !== null,
    []
  );

  const filteredPrompts = useMemo(
    () =>
      SPEAKING_PROMPTS.filter((p) =>
        filter === 'all' ? true : p.register === filter
      ),
    [filter]
  );

  const selectedPrompt =
    SPEAKING_PROMPTS.find((p) => p.id === selectedPromptId) ??
    SPEAKING_PROMPTS[0];

  const modelAudioRef = useRef<HTMLAudioElement | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const cleanupRecordingResources = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setAudioLevel(0);
  };

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      if (modelAudioRef.current) {
        modelAudioRef.current.pause();
      }
      if (userAudioRef.current) {
        userAudioRef.current.pause();
      }
    };
  }, []);

  const handleSelectPrompt = (id: string) => {
    if (recordingState === 'recording') {
      stopRecording();
    }
    if (modelAudioRef.current) {
      modelAudioRef.current.pause();
      setModelPlaying(false);
    }
    if (userAudioRef.current) {
      userAudioRef.current.pause();
      setPlayingUserRecording(false);
    }
    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setTranscript('');
    setMicError(null);
    setRecordSeconds(0);
    setSelectedPromptId(id);
  };

  const handlePlayNativeModel = async () => {
    if (modelAudioRef.current) {
      modelAudioRef.current.pause();
      modelAudioRef.current = null;
    }
    setTtsError(null);
    setModelLoading(true);
    try {
      const url = await fetchNeuralSpeechUrl(
        selectedPrompt.speaker,
        selectedPrompt.text,
        selectedPrompt.register
      );
      const audio = new Audio(url);
      audio.playbackRate = modelSpeed;
      modelAudioRef.current = audio;
      setModelLoading(false);
      setModelPlaying(true);

      audio.onended = () => {
        setModelPlaying(false);
      };
      audio.onerror = () => {
        setModelPlaying(false);
        setTtsError({ message: 'Unable to play the British audio model.' });
      };
      await audio.play();
    } catch (err) {
      setModelLoading(false);
      setModelPlaying(false);
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({ message: 'Failed to generate British neural speech.' });
      }
    }
  };

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError(
        'Your browser does not support microphone recording (MediaRecorder API).'
      );
      return;
    }

    if (recordedUrl) {
      URL.revokeObjectURL(recordedUrl);
      setRecordedUrl(null);
    }
    setTranscript('');
    setRecordSeconds(0);

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      setMicError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access in your browser settings and try again.'
          : 'Could not access your microphone. Please check that a microphone is connected.'
      );
      return;
    }

    streamRef.current = stream;
    chunksRef.current = [];

    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: recorder.mimeType || 'audio/webm',
      });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      cleanupRecordingResources();
    };

    // Live audio level meter using Web Audio AnalyserNode
    try {
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (let i = 0; i < data.length; i += 1) {
          const deviation = Math.abs(data[i] - 128) / 128;
          if (deviation > peak) peak = deviation;
        }
        setAudioLevel(Math.min(100, Math.round(peak * 220)));
        animFrameRef.current = window.requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch {
      // Waveform meter is optional if AudioContext is restricted
    }

    // Optional British English SpeechRecognition transcription
    const RecognitionCtor = getSpeechRecognitionCtor();
    if (RecognitionCtor) {
      try {
        const recognition = new RecognitionCtor();
        recognition.lang = 'en-GB';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i += 1) {
            combined += `${event.results[i][0]?.transcript ?? ''} `;
          }
          setTranscript(combined.trim());
        };
        recognition.onerror = () => {
          // Audio recording continues cleanly even if browser speech recognition errors
        };
        recognition.start();
        recognitionRef.current = recognition;
      } catch {
        // Ignore speech recognition initialization errors
      }
    }

    recorder.start();
    setRecordingState('recording');
    timerRef.current = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
  };

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    } else {
      cleanupRecordingResources();
    }
    setRecordingState('idle');
  };

  const handlePlayUserRecording = async () => {
    if (!recordedUrl) return;
    if (userAudioRef.current) {
      userAudioRef.current.pause();
      userAudioRef.current = null;
    }
    const audio = new Audio(recordedUrl);
    userAudioRef.current = audio;
    setPlayingUserRecording(true);
    audio.onended = () => setPlayingUserRecording(false);
    audio.onerror = () => setPlayingUserRecording(false);
    await audio.play();
  };

  // Word-match comparison when speech recognition produced a transcript
  const wordComparison = useMemo(() => {
    if (!transcript.trim()) return null;
    const spokenWords = new Set(normalizeWords(transcript));
    const targetTokens = selectedPrompt.text.split(/\s+/);
    return targetTokens.map((token) => {
      const clean = token.toLowerCase().replace(/[^a-z0-9']/g, '');
      const matched = clean.length === 0 || spokenWords.has(clean);
      return { token, matched };
    });
  }, [transcript, selectedPrompt.text]);

  const speakerProfile = VOICE_PROFILES[selectedPrompt.speaker];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Pronunciation &amp; Register Studio
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl">
          Speaking Practice
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          Select a formal or informal sentence, listen closely to the British
          neural voice model, record yourself speaking, and compare your
          recording side by side.
        </p>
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

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Prompt List Sidebar */}
        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-[#0F294A]">
                Practice Sentences
              </h2>
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                {(['all', 'informal', 'formal'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`min-h-[32px] rounded-md px-2.5 text-xs font-medium capitalize transition-colors ${
                      filter === f
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600 hover:text-[#0F294A]'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {filteredPrompts.map((prompt) => {
                const isSelected = prompt.id === selectedPrompt.id;
                return (
                  <button
                    key={prompt.id}
                    type="button"
                    onClick={() => handleSelectPrompt(prompt.id)}
                    className={`w-full rounded-lg border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className={`font-semibold capitalize ${
                          prompt.register === 'formal'
                            ? 'text-[#0F294A]'
                            : 'text-[#0284C7]'
                        }`}
                      >
                        {prompt.register} · {prompt.situation}
                      </span>
                      <span className="text-slate-400">
                        {VOICE_PROFILES[prompt.speaker].name}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-medium text-slate-800 line-clamp-2">
                      {prompt.text}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active Practice Studio */}
        <section className="space-y-6 lg:col-span-7">
          {/* Step 1: Listen to Native Model */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={speakerProfile.avatar}
                  alt={speakerProfile.name}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                    Step 1 · Listen to British Model ({selectedPrompt.register})
                  </p>
                  <p className="text-xs text-slate-500">
                    {speakerProfile.roleLabel} · {speakerProfile.name} (
                    {speakerProfile.accent})
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                {([0.75, 1] as const).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setModelSpeed(spd)}
                    className={`min-h-[30px] rounded-md px-2.5 font-mono text-xs font-medium tabular-nums ${
                      modelSpeed === spd
                        ? 'bg-[#0F294A] text-white'
                        : 'text-slate-600'
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>
            </div>

            <blockquote className="mt-5 font-editorial text-xl font-semibold leading-relaxed text-[#0F294A]">
              &ldquo;{selectedPrompt.text}&rdquo;
            </blockquote>

            <p className="mt-3 text-sm text-slate-600">
              <strong className="font-semibold text-[#0F294A]">
                Pronunciation focus:{' '}
              </strong>
              {selectedPrompt.pronunciationTip}
            </p>

            <div className="mt-5">
              <button
                type="button"
                onClick={() => void handlePlayNativeModel()}
                disabled={modelLoading}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F294A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {modelLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
                {modelLoading
                  ? 'Loading British Voice...'
                  : modelPlaying
                    ? 'Playing Model Audio...'
                    : 'Listen to Model Audio'}
              </button>
            </div>
          </div>

          {/* Step 2: Record & Compare */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Step 2 · Record &amp; Compare Yourself
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#0F294A]">
              Your Voice Recording
            </h2>

            {micError && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{micError}</span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {recordingState === 'idle' ? (
                <button
                  type="button"
                  onClick={() => void startRecording()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  <Mic className="h-4 w-4" />
                  {recordedUrl ? 'Record Again' : 'Start Recording'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700 whitespace-nowrap shrink-0"
                >
                  <Square className="h-4 w-4" />
                  Stop Recording
                </button>
              )}

              {recordedUrl && recordingState === 'idle' && (
                <button
                  type="button"
                  onClick={() => void handlePlayUserRecording()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#0F294A] transition-colors hover:border-[#2563EB] whitespace-nowrap shrink-0"
                >
                  <Play className="h-4 w-4 text-[#2563EB]" />
                  {playingUserRecording
                    ? 'Playing Your Voice...'
                    : 'Replay My Recording'}
                </button>
              )}

              {recordedUrl && recordingState === 'idle' && (
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(recordedUrl);
                    setRecordedUrl(null);
                    setTranscript('');
                    setRecordSeconds(0);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {/* Live Recording Meter */}
            {recordingState === 'recording' && (
              <div className="mt-5 rounded-lg border border-blue-200 bg-[#EFF6FF] p-4">
                <div className="flex items-center justify-between text-xs font-medium text-[#0F294A]">
                  <span>Listening via microphone (en-GB)...</span>
                  <span className="font-mono tabular-nums">
                    {formatSeconds(recordSeconds)}
                  </span>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-blue-100">
                  <div
                    className="h-full rounded-full bg-[#2563EB] transition-[width] duration-75"
                    style={{ width: `${Math.max(6, audioLevel)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Playback & Side-by-Side Comparison */}
            {recordedUrl && recordingState === 'idle' && (
              <div className="mt-5 space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="mb-2 text-xs font-medium text-slate-500">
                    Compare by ear: play your recording, then play the native
                    British model above.
                  </p>
                  <audio
                    controls
                    src={recordedUrl}
                    className="w-full"
                    aria-label="Your recorded pronunciation"
                  />
                </div>

                {transcript ? (
                  <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-4">
                    <p className="text-xs font-semibold text-[#0F294A]">
                      Speech Recognition Transcript (Browser en-GB)
                    </p>
                    <p className="mt-1.5 text-sm text-slate-800">
                      &ldquo;{transcript}&rdquo;
                    </p>

                    {wordComparison && (
                      <div className="mt-3 border-t border-slate-200 pt-3">
                        <p className="text-xs font-medium text-slate-500">
                          Recognised word match against target sentence:
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-sm">
                          {wordComparison.map((w, i) => (
                            <span
                              key={`${w.token}-${i}`}
                              className={`rounded px-1.5 py-0.5 ${
                                w.matched
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {w.token}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    {speechRecSupported
                      ? 'No speech transcript was detected—replay your recording above to compare pronunciation directly with the British model.'
                      : 'Live speech-to-text recognition is not supported in this browser; your audio recording and side-by-side playback comparison work normally.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
