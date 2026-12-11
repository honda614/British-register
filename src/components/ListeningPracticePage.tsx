import {
  FORMAL_CONVERSATION,
  FORMAL_CONVERSATION_TITLE,
  INFORMAL_CONVERSATION,
  INFORMAL_CONVERSATION_TITLE,
  VOICE_PROFILES,
  type RegisterStyle,
} from '../data/learningContent';
import { ConversationAudioPlayer } from './ConversationAudioPlayer';

interface ListeningPracticePageProps {
  selectedOption: RegisterStyle;
  onSelectOption: (option: RegisterStyle) => void;
}

export function ListeningPracticePage({
  selectedOption,
  onSelectOption,
}: ListeningPracticePageProps) {
  const isInformal = selectedOption === 'informal';

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          Natural British Neural Audio Studio
        </p>
        <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight text-[#0F294A] sm:text-4xl">
          Listening Practice
        </h1>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-600">
          Listen to both complete original conversations spoken by two distinct
          British neural voices—<strong>{VOICE_PROFILES.teacher.name}</strong>{' '}
          (British female teacher) and <strong>{VOICE_PROFILES.student.name}</strong>{' '}
          (British male student)—with natural turn-taking pauses, speed
          controls, and synced text.
        </p>

        {/* Option A / Option B Switcher */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onSelectOption('informal')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              isInformal
                ? 'border-[#2563EB] bg-[#EFF6FF]'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                Option A
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                19 turns
              </span>
            </div>
            <p className="mt-1.5 text-base font-semibold text-[#0F294A]">
              Informal Conversation
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {INFORMAL_CONVERSATION_TITLE}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onSelectOption('formal')}
            className={`rounded-xl border p-4 text-left transition-colors ${
              !isInformal
                ? 'border-[#0F294A] bg-[#EFF6FF]'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#0F294A]">
                Option B
              </span>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                19 turns
              </span>
            </div>
            <p className="mt-1.5 text-base font-semibold text-[#0F294A]">
              Formal Conversation
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {FORMAL_CONVERSATION_TITLE}
            </p>
          </button>
        </div>
      </div>

      {/* Active Conversation Player */}
      <div className="mt-8">
        <ConversationAudioPlayer
          key={selectedOption}
          register={selectedOption}
          title={
            isInformal ? INFORMAL_CONVERSATION_TITLE : FORMAL_CONVERSATION_TITLE
          }
          turns={isInformal ? INFORMAL_CONVERSATION : FORMAL_CONVERSATION}
          showTranscript={true}
        />
      </div>
    </div>
  );
}
