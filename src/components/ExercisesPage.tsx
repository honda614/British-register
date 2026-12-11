import {
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CONVERSION_TO_FORMAL_ITEMS,
  CONVERSION_TO_INFORMAL_ITEMS,
  FORMAL_CONVERSATION,
  FORMAL_CONVERSATION_TITLE,
  INFORMAL_CONVERSATION,
  INFORMAL_CONVERSATION_TITLE,
  LISTENING_QUESTIONS,
  QUIZ_QUESTIONS,
  STYLE_IDENTIFY_ITEMS,
  type ConversionExerciseItem,
  type RegisterStyle,
  type SpeakerRole,
} from '../data/learningContent';
import { fetchNeuralSpeechUrl, TTSServiceError } from '../services/ttsService';
import { ConversationAudioPlayer } from './ConversationAudioPlayer';
import { TTSErrorBanner } from './TTSErrorBanner';

type ActivityTab = 'A' | 'B' | 'C' | 'D' | 'E';

interface SavedExercisesState {
  identifyAnswers: Record<string, RegisterStyle>;
  toFormalInputs: Record<string, string>;
  toFormalChecked: Record<string, boolean>;
  toInformalInputs: Record<string, string>;
  toInformalChecked: Record<string, boolean>;
  quizAnswers: Record<string, number>;
  quizSubmitted: boolean;
  listeningAnswers: Record<string, number>;
}

const STORAGE_KEY = 'british_register_exercises_v1';

const DEFAULT_STATE: SavedExercisesState = {
  identifyAnswers: {},
  toFormalInputs: {},
  toFormalChecked: {},
  toInformalInputs: {},
  toInformalChecked: {},
  quizAnswers: {},
  quizSubmitted: false,
  listeningAnswers: {},
};

function evaluateConversionAnswer(
  input: string,
  item: ConversionExerciseItem
): { passed: boolean; feedback: string } {
  const normalized = input.trim().toLowerCase();
  if (!normalized) {
    return {
      passed: false,
      feedback: 'Please write a sentence before checking your answer.',
    };
  }

  // If converting to formal, warn against informal markers still present
  if (item.direction === 'to-formal') {
    const informalSlips = ['hey', 'btw', 'cya', 'gonna', 'got it', 'got stuck', "'cause"];
    const foundSlip = informalSlips.find((w) => normalized.includes(w));
    if (foundSlip) {
      return {
        passed: false,
        feedback: `Your sentence still contains an informal expression ("${foundSlip}"). Try replacing it with formal wording.`,
      };
    }
  }

  const matchedGroups = item.acceptableKeywords.filter((group) =>
    group.some((kw) => normalized.includes(kw))
  );

  if (matchedGroups.length === item.acceptableKeywords.length) {
    return {
      passed: true,
      feedback: 'Well done! Your rewrite captures the right register and meaning.',
    };
  }

  if (matchedGroups.length > 0) {
    return {
      passed: false,
      feedback:
        'You are on the right track, though part of the expression could match the target register more closely. Compare with the model answer below.',
    };
  }

  return {
    passed: false,
    feedback:
      'Review the hint or compare your sentence with the model answer to see the key register shift.',
  };
}

export function ExercisesPage() {
  const [activeTab, setActiveTab] = useState<ActivityTab>('A');
  const [state, setState] = useState<SavedExercisesState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      return { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<SavedExercisesState>) };
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedModels, setRevealedModels] = useState<Record<string, boolean>>({});
  const [listeningConversation, setListeningConversation] =
    useState<RegisterStyle>('informal');
  const [showListeningTranscript, setShowListeningTranscript] = useState(false);

  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const [ttsError, setTtsError] = useState<{
    message: string;
    details?: string;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const playModelAudio = async (
    id: string,
    speaker: SpeakerRole,
    text: string,
    register: RegisterStyle
  ) => {
    setTtsError(null);
    setLoadingAudioId(id);
    try {
      const url = await fetchNeuralSpeechUrl(speaker, text, register);
      const audio = new Audio(url);
      await audio.play();
    } catch (err) {
      if (err instanceof TTSServiceError) {
        setTtsError({ message: err.message, details: err.details });
      } else {
        setTtsError({ message: 'Unable to play model pronunciation.' });
      }
    } finally {
      setLoadingAudioId((curr) => (curr === id ? null : curr));
    }
  };

  // Activity A metrics
  const identifyAnsweredCount = Object.keys(state.identifyAnswers).length;
  const identifyCorrectCount = STYLE_IDENTIFY_ITEMS.filter(
    (item) => state.identifyAnswers[item.id] === item.answer
  ).length;

  // Activity D metrics
  const quizAnsweredCount = Object.keys(state.quizAnswers).length;
  const quizCorrectCount = QUIZ_QUESTIONS.filter(
    (q) => state.quizAnswers[q.id] === q.correctIndex
  ).length;

  // Activity E questions for selected conversation
  const activeListeningQuestions = LISTENING_QUESTIONS.filter(
    (q) => q.conversation === listeningConversation
  );
  const listeningCorrectCount = activeListeningQuestions.filter(
    (q) => state.listeningAnswers[q.id] === q.correctIndex
  ).length;

  const tabs: Array<{ id: ActivityTab; label: string; subtitle: string }> = [
    { id: 'A', label: 'Activity A', subtitle: 'Identify Style' },
    { id: 'B', label: 'Activity B', subtitle: 'Informal to Formal' },
    { id: 'C', label: 'Activity C', subtitle: 'Formal to Informal' },
    { id: 'D', label: 'Activity D', subtitle: '10-Question Quiz' },
    { id: 'E', label: 'Activity E', subtitle: 'Listening Check' },
  ];

  const renderConversionList = (
    items: ConversionExerciseItem[],
    inputs: Record<string, string>,
    checked: Record<string, boolean>,
    targetRegister: RegisterStyle,
    onChangeInput: (id: string, val: string) => void,
    onCheckItem: (id: string) => void,
    onResetAll: () => void
  ) => (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F294A]">
            {targetRegister === 'formal'
              ? 'Activity B: Convert Informal into Formal'
              : 'Activity C: Convert Formal into Informal'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {targetRegister === 'formal'
              ? 'Rewrite each casual expression in polite, formal British English.'
              : 'Rewrite each formal sentence so it sounds natural and conversational.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear Answers
        </button>
      </div>

      {items.map((item, idx) => {
        const value = inputs[item.id] ?? '';
        const isChecked = Boolean(checked[item.id]);
        const evaluation = isChecked
          ? evaluateConversionAnswer(value, item)
          : null;
        const showHint = Boolean(revealedHints[item.id]);
        const showModel = Boolean(revealedModels[item.id]);

        return (
          <article
            key={item.id}
            className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-mono font-medium text-[#2563EB] tabular-nums">
                Prompt {idx + 1} of {items.length}
              </span>
              <span>{item.context}</span>
            </div>

            <div className="mt-3 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3">
              <p className="text-xs font-medium text-slate-500">
                {targetRegister === 'formal'
                  ? 'Informal Source'
                  : 'Formal Source'}
              </p>
              <p className="mt-1 text-base font-semibold text-[#0F294A]">
                &ldquo;{item.sourceText}&rdquo;
              </p>
            </div>

            <div className="mt-4">
              <label
                htmlFor={`conv-${item.id}`}
                className="block text-xs font-semibold text-[#0F294A]"
              >
                Your {targetRegister === 'formal' ? 'Formal' : 'Informal'}{' '}
                Rewrite
              </label>
              <textarea
                id={`conv-${item.id}`}
                rows={2}
                value={value}
                onChange={(e) => onChangeInput(item.id, e.target.value)}
                placeholder={
                  targetRegister === 'formal'
                    ? 'Type the formal English version here...'
                    : 'Type the natural, conversational version here...'
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onCheckItem(item.id)}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-[#0F294A] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
              >
                Check Answer
              </button>

              <button
                type="button"
                onClick={() =>
                  setRevealedHints((prev) => ({
                    ...prev,
                    [item.id]: !prev[item.id],
                  }))
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#2563EB]" />
                {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>

              <button
                type="button"
                onClick={() =>
                  setRevealedModels((prev) => ({
                    ...prev,
                    [item.id]: !prev[item.id],
                  }))
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                {showModel ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
                {showModel ? 'Hide Model Answer' : 'Show Model Answer'}
              </button>
            </div>

            {showHint && (
              <p className="mt-3 rounded-lg bg-[#EFF6FF] px-3.5 py-2.5 text-xs text-[#0F294A]">
                <strong className="font-semibold">Hint: </strong>
                {item.hint}
              </p>
            )}

            {evaluation && (
              <div
                className={`mt-3 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-xs ${
                  evaluation.passed
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                {evaluation.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                )}
                <div>
                  <p className="font-semibold">
                    {evaluation.passed ? 'Good Register Match' : 'Needs Review'}
                  </p>
                  <p className="mt-0.5 leading-relaxed">{evaluation.feedback}</p>
                </div>
              </div>
            )}

            {showModel && (
              <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Model {targetRegister === 'formal' ? 'Formal' : 'Informal'}{' '}
                      Answer
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#0F294A]">
                      &ldquo;{item.modelAnswer}&rdquo;
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void playModelAudio(
                        `model-${item.id}`,
                        item.speaker,
                        item.modelAnswer,
                        targetRegister
                      )
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F294A] transition-colors hover:border-[#2563EB] whitespace-nowrap shrink-0"
                  >
                    {loadingAudioId === `model-${item.id}` ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#2563EB]" />
                    )}
                    Hear British Model
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {item.explanation}
                </p>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Interactive Learning Activities
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl">
          Exercises &amp; Comprehension Tests
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          Practise identifying formal and informal registers, converting
          expressions between styles, completing the 10-question quiz, and
          checking your listening comprehension on both teacher–student
          conversations.
        </p>

        {/* Activity Navigation Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-white text-[#0F294A] hover:border-[#2563EB]'
                }`}
              >
                <p
                  className={`font-mono text-[11px] font-medium ${
                    isActive ? 'text-blue-200' : 'text-[#2563EB]'
                  }`}
                >
                  {tab.label}
                </p>
                <p className="mt-0.5 text-xs font-semibold truncate">
                  {tab.subtitle}
                </p>
              </button>
            );
          })}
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

      <div className="mt-8">
        {/* ACTIVITY A: IDENTIFY THE STYLE */}
        {activeTab === 'A' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0F294A]">
                  Activity A: Identify the Style
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Decide whether each sentence belongs to Formal or Informal
                  English.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[#0F294A] tabular-nums">
                  Score: {identifyCorrectCount} / {STYLE_IDENTIFY_ITEMS.length} (
                  {identifyAnsweredCount} answered)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({ ...prev, identifyAnswers: {} }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {STYLE_IDENTIFY_ITEMS.map((item, idx) => {
                const chosen = state.identifyAnswers[item.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === item.answer;

                return (
                  <article
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-mono font-medium text-[#2563EB] tabular-nums">
                        Sentence {idx + 1} of {STYLE_IDENTIFY_ITEMS.length}
                      </span>
                      {isAnswered && (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Correct
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" />
                              Incorrect
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-base font-medium text-[#0F172A]">
                      &ldquo;{item.sentence}&rdquo;
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {(['informal', 'formal'] as const).map((option) => {
                        const selected = chosen === option;
                        const isActualAnswer = item.answer === option;

                        let btnClass =
                          'border-slate-300 bg-white text-[#0F294A] hover:border-[#2563EB]';
                        if (isAnswered) {
                          if (isActualAnswer) {
                            btnClass =
                              'border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold';
                          } else if (selected) {
                            btnClass =
                              'border-rose-500 bg-rose-50 text-rose-900';
                          } else {
                            btnClass =
                              'border-slate-200 bg-slate-50 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                identifyAnswers: {
                                  ...prev.identifyAnswers,
                                  [item.id]: option,
                                },
                              }))
                            }
                            className={`min-h-[40px] rounded-lg border px-4 py-2 text-sm font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${btnClass}`}
                          >
                            {option} English
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="mt-4 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                        <p>
                          <strong className="text-[#0F294A]">Key cue: </strong>
                          {item.cue}
                        </p>
                        <p className="mt-1">{item.explanation}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* ACTIVITY B: CONVERT INFORMAL INTO FORMAL */}
        {activeTab === 'B' &&
          renderConversionList(
            CONVERSION_TO_FORMAL_ITEMS,
            state.toFormalInputs,
            state.toFormalChecked,
            'formal',
            (id, val) =>
              setState((prev) => ({
                ...prev,
                toFormalInputs: { ...prev.toFormalInputs, [id]: val },
                toFormalChecked: { ...prev.toFormalChecked, [id]: false },
              })),
            (id) =>
              setState((prev) => ({
                ...prev,
                toFormalChecked: { ...prev.toFormalChecked, [id]: true },
              })),
            () =>
              setState((prev) => ({
                ...prev,
                toFormalInputs: {},
                toFormalChecked: {},
              }))
          )}

        {/* ACTIVITY C: CONVERT FORMAL INTO INFORMAL */}
        {activeTab === 'C' &&
          renderConversionList(
            CONVERSION_TO_INFORMAL_ITEMS,
            state.toInformalInputs,
            state.toInformalChecked,
            'informal',
            (id, val) =>
              setState((prev) => ({
                ...prev,
                toInformalInputs: { ...prev.toInformalInputs, [id]: val },
                toInformalChecked: { ...prev.toInformalChecked, [id]: false },
              })),
            (id) =>
              setState((prev) => ({
                ...prev,
                toInformalChecked: { ...prev.toInformalChecked, [id]: true },
              })),
            () =>
              setState((prev) => ({
                ...prev,
                toInformalInputs: {},
                toInformalChecked: {},
              }))
          )}

        {/* ACTIVITY D: 10-QUESTION MULTIPLE-CHOICE QUIZ */}
        {activeTab === 'D' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0F294A]">
                  Activity D: Multiple-Choice Quiz (10 Questions)
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Select the best answer for each question, then submit to see
                  your score and detailed feedback.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-slate-600 tabular-nums">
                  {quizAnsweredCount} / {QUIZ_QUESTIONS.length} selected
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      quizAnswers: {},
                      quizSubmitted: false,
                    }))
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake Quiz
                </button>
              </div>
            </div>

            {state.quizSubmitted && (
              <div className="rounded-xl border border-[#2563EB]/30 bg-[#EFF6FF] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                      Final Quiz Score
                    </p>
                    <p className="mt-1 font-editorial text-2xl font-bold text-[#0F294A] tabular-nums">
                      {quizCorrectCount} / {QUIZ_QUESTIONS.length} (
                      {Math.round(
                        (quizCorrectCount / QUIZ_QUESTIONS.length) * 100
                      )}
                      %)
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {quizCorrectCount >= 9
                        ? 'Excellent command of formal and informal British register.'
                        : quizCorrectCount >= 7
                          ? 'Strong progress! Review the explanations below for any missed questions.'
                          : 'Keep practising—review the Comparison page and try the quiz again.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {QUIZ_QUESTIONS.map((q) => {
                const chosenIdx = state.quizAnswers[q.id];
                const isCorrect = chosenIdx === q.correctIndex;

                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-base font-semibold text-[#0F294A]">
                        <span className="mr-2 font-mono text-sm text-[#2563EB] tabular-nums">
                          {String(q.number).padStart(2, '0')}.
                        </span>
                        {q.question}
                      </h3>

                      {state.quizSubmitted && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Correct
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" />
                              Incorrect
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosenIdx === optIdx;
                        const isRightOption = q.correctIndex === optIdx;

                        let optionClasses =
                          'border-slate-200 bg-white text-slate-800 hover:border-[#2563EB]';

                        if (state.quizSubmitted) {
                          if (isRightOption) {
                            optionClasses =
                              'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                          } else if (isSelected && !isRightOption) {
                            optionClasses =
                              'border-rose-500 bg-rose-50 text-rose-950';
                          } else {
                            optionClasses =
                              'border-slate-200 bg-slate-50 text-slate-400';
                          }
                        } else if (isSelected) {
                          optionClasses =
                            'border-[#0F294A] bg-[#EFF6FF] text-[#0F294A] font-medium';
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={state.quizSubmitted}
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                quizAnswers: {
                                  ...prev.quizAnswers,
                                  [q.id]: optIdx,
                                },
                              }))
                            }
                            className={`flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors ${optionClasses}`}
                          >
                            <span>{opt}</span>
                            {state.quizSubmitted && isRightOption && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            )}
                            {state.quizSubmitted &&
                              isSelected &&
                              !isRightOption && (
                                <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                              )}
                          </button>
                        );
                      })}
                    </div>

                    {state.quizSubmitted && (
                      <p className="mt-3.5 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
                        <strong className="text-[#0F294A]">Explanation: </strong>
                        {q.explanation}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>

            {!state.quizSubmitted && (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-600">
                  {quizAnsweredCount === QUIZ_QUESTIONS.length
                    ? 'All 10 questions answered. Ready to check your score!'
                    : `Answer all 10 questions (${QUIZ_QUESTIONS.length - quizAnsweredCount} remaining) or submit now to review.`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setState((prev) => ({ ...prev, quizSubmitted: true }));
                    window.scrollTo({ top: 180, behavior: 'smooth' });
                  }}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0F294A] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#193B68] whitespace-nowrap shrink-0"
                >
                  Submit Quiz &amp; View Score
                </button>
              </div>
            )}
          </div>
        )}

        {/* ACTIVITY E: LISTENING COMPREHENSION (BOTH CONVERSATIONS) */}
        {activeTab === 'E' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0F294A]">
                  Activity E: Listening Comprehension
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Listen to either complete conversation in natural British
                  voices and answer the comprehension questions below.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setShowListeningTranscript((prev) => !prev)
                  }
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F294A] hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  {showListeningTranscript ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {showListeningTranscript
                    ? 'Hide Transcript'
                    : 'Show Transcript'}
                </button>
              </div>
            </div>

            {/* Conversation Selector */}
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setListeningConversation('informal')}
                className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  listeningConversation === 'informal'
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                Conversation 1: Informal
              </button>
              <button
                type="button"
                onClick={() => setListeningConversation('formal')}
                className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  listeningConversation === 'formal'
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                Conversation 2: Formal
              </button>
            </div>

            <ConversationAudioPlayer
              key={`ex-listen-${listeningConversation}`}
              register={listeningConversation}
              title={
                listeningConversation === 'informal'
                  ? INFORMAL_CONVERSATION_TITLE
                  : FORMAL_CONVERSATION_TITLE
              }
              turns={
                listeningConversation === 'informal'
                  ? INFORMAL_CONVERSATION
                  : FORMAL_CONVERSATION
              }
              showTranscript={showListeningTranscript}
              compact={true}
            />

            {/* Questions for selected conversation */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-[#0F294A]">
                  Comprehension Questions ·{' '}
                  {listeningConversation === 'informal' ? 'Informal' : 'Formal'}{' '}
                  Conversation
                </h3>
                <span className="font-mono text-xs font-semibold text-[#0F294A] tabular-nums">
                  Score: {listeningCorrectCount} /{' '}
                  {activeListeningQuestions.length}
                </span>
              </div>

              {activeListeningQuestions.map((lq, idx) => {
                const chosen = state.listeningAnswers[lq.id];
                const isAnswered = chosen !== undefined;
                const isCorrect = chosen === lq.correctIndex;

                return (
                  <article
                    key={lq.id}
                    className="rounded-xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-base font-semibold text-[#0F294A]">
                        <span className="mr-2 font-mono text-sm text-[#2563EB] tabular-nums">
                          {idx + 1}.
                        </span>
                        {lq.question}
                      </p>
                      {isAnswered && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                            isCorrect ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Correct
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" />
                              Incorrect
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {lq.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const rightOpt = lq.correctIndex === optIdx;

                        let cls =
                          'border-slate-200 bg-white text-slate-800 hover:border-[#2563EB]';
                        if (isAnswered) {
                          if (rightOpt) {
                            cls =
                              'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                          } else if (selected) {
                            cls = 'border-rose-500 bg-rose-50 text-rose-950';
                          } else {
                            cls =
                              'border-slate-200 bg-slate-50 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setState((prev) => ({
                                ...prev,
                                listeningAnswers: {
                                  ...prev.listeningAnswers,
                                  [lq.id]: optIdx,
                                },
                              }))
                            }
                            className={`min-h-[42px] rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                        <strong className="text-[#0F294A]">Check: </strong>
                        {lq.explanation}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
