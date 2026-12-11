import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  GitCompare,
  Headphones,
  Loader2,
  MessageSquare,
  Mic,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import {
  COMPARISON_PAIRS,
  HERO_ILLUSTRATION,
  VOICE_PROFILES,
  type RegisterStyle,
  type SpeakerRole,
} from '../data/learningContent';
import { fetchNeuralSpeechUrl, TTSServiceError } from '../services/ttsService';
import type { SectionId } from '../types/navigation';
import { TTSErrorBanner } from './TTSErrorBanner';

interface HomePageProps {
  onNavigate: (section: SectionId) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  const previewIndices = [0, 1, 8, 10];
  const previewPairs = previewIndices.map((idx) => COMPARISON_PAIRS[idx]);

  const handlePlaySample = async (
    key: string,
    speaker: SpeakerRole,
    text: string,
    register: RegisterStyle
  ) => {
    setTtsError(null);
    setLoadingKey(key);
    try {
      const url = await fetchNeuralSpeechUrl(speaker, text, register);
      const audio = new Audio(url);
      setPlayingKey(key);
      audio.onended = () => setPlayingKey((curr) => (curr === key ? null : curr));
      audio.onerror = () => {
        setPlayingKey(null);
        setTtsError({
          message: 'Playback failed for this audio clip. Please try again.',
        });
      };
      await audio.play();
    } catch (err) {
      setPlayingKey(null);
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({
          message: 'Unable to play British neural speech at the moment.',
        });
      }
    } finally {
      setLoadingKey((curr) => (curr === key ? null : curr));
    }
  };

  const modules: Array<{
    id: SectionId;
    title: string;
    description: string;
    icon: typeof MessageSquare;
    actionLabel: string;
  }> = [
    {
      id: 'informal',
      title: 'Informal English',
      description:
        'Explore a natural, relaxed conversation between a teacher and a student with everyday idioms and contractions.',
      icon: MessageSquare,
      actionLabel: 'Read Dialogue',
    },
    {
      id: 'formal',
      title: 'Formal English',
      description:
        'Study the polite, academic counterpart featuring complete grammar, modal requests, and respectful greetings.',
      icon: BookOpen,
      actionLabel: 'Read Dialogue',
    },
    {
      id: 'compare',
      title: 'Compare Expressions',
      description:
        'Examine 11 side-by-side pairs with clear explanations of when and why each expression is used.',
      icon: GitCompare,
      actionLabel: 'Compare Side by Side',
    },
    {
      id: 'listening',
      title: 'Listening Practice',
      description:
        'Listen to both complete dialogues spoken by natural British female and male AI voices with synced text.',
      icon: Headphones,
      actionLabel: 'Open Audio Player',
    },
    {
      id: 'exercises',
      title: 'Interactive Exercises',
      description:
        'Test your mastery across style identification, sentence rewriting, listening checks, and a 10-question quiz.',
      icon: CheckSquare,
      actionLabel: 'Start Activities',
    },
    {
      id: 'speaking',
      title: 'Speaking Practice',
      description:
        'Listen to British neural speech, record your own voice, review live transcription, and compare pronunciation.',
      icon: Mic,
      actionLabel: 'Open Studio',
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-[#2563EB]">
                British English Communication · University &amp; Academic Track
              </p>

              <h1 className="mt-3 max-w-xl text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
                Master Formal and Informal English
              </h1>

              <p className="mt-4 max-w-xl text-lg font-medium leading-relaxed text-slate-700">
                Learn how to communicate naturally and appropriately in different
                situations.
              </p>

              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-600">
                Knowing what to say is only half of fluent English—knowing{' '}
                <strong className="font-semibold text-[#0F294A]">how</strong> to
                say it to a friend versus a university lecturer makes all the
                difference. Read realistic teacher–student dialogues, listen to
                natural British neural voices, compare expressions side by side,
                and practise speaking with confidence.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('informal')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F294A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('listening')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#0F294A] transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF] whitespace-nowrap shrink-0"
                >
                  <Headphones className="h-4 w-4 text-[#2563EB]" />
                  Listening Practice
                </button>
              </div>

              {/* Voice Cast Strip */}
              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-slate-200 pt-6 text-xs text-slate-600">
                <div className="flex items-center gap-2.5">
                  <img
                    src={VOICE_PROFILES.teacher.avatar}
                    alt="Teacher Sonia portrait"
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-full border border-slate-200 object-cover"
                  />
                  <div>
                    <p className="font-semibold text-[#0F294A]">
                      Teacher · {VOICE_PROFILES.teacher.name}
                    </p>
                    <p className="text-slate-500">
                      {VOICE_PROFILES.teacher.accent}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <img
                    src={VOICE_PROFILES.student.avatar}
                    alt="Student Ryan portrait"
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 rounded-full border border-slate-200 object-cover"
                  />
                  <div>
                    <p className="font-semibold text-[#0F294A]">
                      Student · {VOICE_PROFILES.student.name}
                    </p>
                    <p className="text-slate-500">
                      {VOICE_PROFILES.student.accent}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Educational Illustration */}
            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-[#F1F5F9]">
                {!imageFailed ? (
                  <img
                    src={HERO_ILLUSTRATION}
                    alt="Illustration of a British university teacher and student conversing across a sunlit study table"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-[#EFF6FF] via-white to-[#E2E8F0] p-8 text-center">
                    <BookOpen className="h-12 w-12 text-[#0F294A]" />
                    <p className="mt-3 font-editorial text-lg font-semibold text-[#0F294A]">
                      Real-World Academic Dialogues
                    </p>
                    <p className="mt-1 max-w-xs text-sm text-slate-600">
                      Side-by-side formal and informal conversations with British
                      English neural speech.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Two Large Sections: Formal English & Informal English */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl">
            Two Registers, One Real-Life Conversation
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600">
            Compare how the same 19-turn conversation between a teacher and a
            student changes depending on tone, vocabulary, and social context.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Formal English Card */}
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0F294A]">
                  Academic &amp; Professional Register
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  19 Turns
                </span>
              </div>

              <h3 className="mt-5 font-editorial text-2xl font-semibold text-[#0F294A]">
                Formal English
              </h3>

              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Used in university tutorials, academic essays, job interviews,
                and respectful communication with teachers or colleagues. It
                relies on full grammatical structures, polite modal requests, and
                precise vocabulary.
              </p>

              <div className="mt-6 rounded-lg bg-[#F8FAFC] p-4 border border-slate-200">
                <p className="text-xs font-medium text-slate-500">
                  Sample Opening · Teacher
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#0F294A]">
                  &ldquo;Good morning! I noticed that you haven&apos;t
                  participated much in class recently. Is everything
                  alright?&rdquo;
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-slate-600">
                <li>· Full verb forms (&ldquo;did not&rdquo;, &ldquo;I am going to&rdquo;)</li>
                <li>· Polite requests (&ldquo;Could you please explain it again?&rdquo;)</li>
                <li>· Courteous closings (&ldquo;Have a nice day!&rdquo;)</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate('formal')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
              >
                Explore Formal English
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePlaySample(
                    'home-frm',
                    'teacher',
                    "Good morning! I noticed that you haven't participated much in class recently. Is everything alright?",
                    'formal'
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#0F294A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {loadingKey === 'home-frm' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                )}
                {playingKey === 'home-frm' ? 'Speaking...' : 'Hear Sample'}
              </button>
            </div>
          </article>

          {/* Informal English Card */}
          <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                  Everyday &amp; Conversational Register
                </span>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  19 Turns
                </span>
              </div>

              <h3 className="mt-5 font-editorial text-2xl font-semibold text-[#0F294A]">
                Informal English
              </h3>

              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Natural in casual conversations with friends, classmates, and
                approachable teachers outside formal assessments. It features
                warm idioms, phrasal verbs, contractions, and conversational
                shorthand.
              </p>

              <div className="mt-6 rounded-lg bg-[#EFF6FF]/60 p-4 border border-blue-200/80">
                <p className="text-xs font-medium text-[#0284C7]">
                  Sample Opening · Teacher
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#0F294A]">
                  &ldquo;Hey! Haven&apos;t seen you talking much in class lately.
                  Everything okay?&rdquo;
                </p>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-slate-600">
                <li>· Contractions &amp; reductions (&ldquo;How&apos;d&rdquo;, &ldquo;I&apos;m gonna&rdquo;)</li>
                <li>· Friendly idioms (&ldquo;Give it a shot&rdquo;, &ldquo;Give me a hand&rdquo;)</li>
                <li>· Casual shorthand (&ldquo;Btw&rdquo;, &ldquo;Got it!&rdquo;, &ldquo;CYA!&rdquo;)</li>
              </ul>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onNavigate('informal')}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                Explore Informal English
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  handlePlaySample(
                    'home-inf',
                    'teacher',
                    "Hey! Haven't seen you talking much in class lately. Everything okay?",
                    'informal'
                  )
                }
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-[#0F294A] transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {loadingKey === 'home-inf' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                )}
                {playingKey === 'home-inf' ? 'Speaking...' : 'Hear Sample'}
              </button>
            </div>
          </article>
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
      </section>

      {/* Comparison Preview */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0F294A]">
                Comparison Preview
              </h2>
              <p className="mt-1.5 text-[15px] text-slate-600">
                See how everyday informal phrases translate into formal British
                English.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('compare')}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#0F294A] whitespace-nowrap shrink-0"
            >
              View all 11 comparisons
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pr-4">Informal English</th>
                  <th className="py-3 px-4">Formal English</th>
                  <th className="py-3 pl-4">When to Use</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {previewPairs.map((pair) => (
                  <tr key={pair.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-medium text-[#0284C7]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handlePlaySample(
                              `prev-inf-${pair.id}`,
                              pair.speakerSample,
                              pair.informal,
                              'informal'
                            )
                          }
                          aria-label={`Listen to informal expression: ${pair.informal}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                        >
                          {loadingKey === `prev-inf-${pair.id}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span>{pair.informal}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#0F294A]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handlePlaySample(
                              `prev-frm-${pair.id}`,
                              pair.speakerSample,
                              pair.formal,
                              'formal'
                            )
                          }
                          aria-label={`Listen to formal expression: ${pair.formal}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#0F294A] hover:text-[#0F294A]"
                        >
                          {loadingKey === `prev-frm-${pair.id}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Volume2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span>{pair.formal}</span>
                      </div>
                    </td>
                    <td className="py-3.5 pl-4 text-slate-600">
                      {pair.category}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Clear Navigation to All Learning Sections */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-[#0F294A] sm:text-3xl">
            Complete Learning Pathway
          </h2>
          <p className="mt-2 text-[15px] text-slate-600">
            Jump directly to any module to read, listen, compare, test your
            knowledge, or practise speaking aloud.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  onNavigate(mod.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-[#2563EB] hover:bg-[#EFF6FF]/35"
              >
                <div>
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#0F294A] transition-colors group-hover:bg-[#0F294A] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#0F294A]">
                    {mod.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {mod.description}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
                  {mod.actionLabel}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
