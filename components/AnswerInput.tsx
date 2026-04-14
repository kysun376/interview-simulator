'use client';

import { AnswerMode, Choice } from '@/lib/types';

interface Props {
  mode: AnswerMode;
  onModeChange: (mode: AnswerMode) => void;
  freeformText: string;
  onFreeformChange: (text: string) => void;
  choices: Choice[];
  selectedChoiceId: string | null;
  onChoiceSelect: (choiceId: string) => void;
  loadingChoices: boolean;
}

export default function AnswerInput({
  mode,
  onModeChange,
  freeformText,
  onFreeformChange,
  choices,
  selectedChoiceId,
  onChoiceSelect,
  loadingChoices,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-zinc-700">Answer with:</span>
        <button
          onClick={() => onModeChange('freeform')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'freeform'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
          }`}
        >
          Written Response
        </button>
        <button
          onClick={() => onModeChange('multiple-choice')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            mode === 'multiple-choice'
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
          }`}
        >
          Multiple Choice
        </button>
      </div>

      {mode === 'freeform' ? (
        <div className="space-y-2">
          <textarea
            value={freeformText}
            onChange={(e) => onFreeformChange(e.target.value)}
            placeholder="Type your answer here. For behavioral questions, try to use the STAR format: describe the Situation, Task, Action, and Result..."
            rows={8}
            className="w-full rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-900 placeholder-zinc-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="text-right text-xs text-zinc-400">
            {freeformText.length} characters
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {loadingChoices ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
              <span className="ml-3 text-sm text-zinc-500">Generating options...</span>
            </div>
          ) : (
            choices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => onChoiceSelect(choice.id)}
                className={`w-full rounded-lg border-2 p-4 text-left transition-all ${
                  selectedChoiceId === choice.id
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
                }`}
              >
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-700">
                  {choice.label}
                </span>
                <span className="text-sm text-zinc-800">{choice.text}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
