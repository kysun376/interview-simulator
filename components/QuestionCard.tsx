'use client';

import { Question, AnswerMode, Choice } from '@/lib/types';
import AnswerInput from './AnswerInput';

const categoryBadge: Record<string, string> = {
  behavioral: 'bg-blue-100 text-blue-700',
  case: 'bg-purple-100 text-purple-700',
  situational: 'bg-teal-100 text-teal-700',
};

const difficultyBadge: Record<string, string> = {
  easy: 'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  hard: 'bg-rose-100 text-rose-700',
};

interface Props {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  answerMode: AnswerMode;
  onAnswerModeChange: (mode: AnswerMode) => void;
  freeformText: string;
  onFreeformChange: (text: string) => void;
  choices: Choice[];
  selectedChoiceId: string | null;
  onChoiceSelect: (choiceId: string) => void;
  loadingChoices: boolean;
  onSubmit: () => void;
  submitting: boolean;
  canSubmit: boolean;
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  answerMode,
  onAnswerModeChange,
  freeformText,
  onFreeformChange,
  choices,
  selectedChoiceId,
  onChoiceSelect,
  loadingChoices,
  onSubmit,
  submitting,
  canSubmit,
}: Props) {
  return (
    <div className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryBadge[question.category]}`}>
            {question.category}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${difficultyBadge[question.difficulty]}`}>
            {question.difficulty}
          </span>
        </div>
        <span className="text-sm text-zinc-400">
          {questionNumber} / {totalQuestions}
        </span>
      </div>

      <p className="text-lg leading-relaxed text-zinc-900">{question.text}</p>

      {question.followUp && (
        <p className="text-sm italic text-zinc-500">Follow-up: {question.followUp}</p>
      )}

      <AnswerInput
        mode={answerMode}
        onModeChange={onAnswerModeChange}
        freeformText={freeformText}
        onFreeformChange={onFreeformChange}
        choices={choices}
        selectedChoiceId={selectedChoiceId}
        onChoiceSelect={onChoiceSelect}
        loadingChoices={loadingChoices}
      />

      <button
        onClick={onSubmit}
        disabled={!canSubmit || submitting}
        className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
      >
        {submitting ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Analyzing your answer...
          </span>
        ) : (
          'Submit Answer'
        )}
      </button>
    </div>
  );
}
