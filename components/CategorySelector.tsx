'use client';

import { QuestionCategory } from '@/lib/types';

const categories: { value: QuestionCategory; label: string; description: string }[] = [
  {
    value: 'behavioral',
    label: 'Behavioral',
    description: 'STAR method questions about past experiences',
  },
  {
    value: 'case',
    label: 'Case Study',
    description: 'Open-ended analytical and business problems',
  },
  {
    value: 'situational',
    label: 'Situational',
    description: 'Hypothetical workplace scenarios',
  },
];

interface Props {
  selected: QuestionCategory | null;
  onSelect: (category: QuestionCategory) => void;
  jobDescriptionMode: boolean;
  onToggleJobDescription: () => void;
  jobDescription: string;
  onJobDescriptionChange: (text: string) => void;
}

export default function CategorySelector({
  selected,
  onSelect,
  jobDescriptionMode,
  onToggleJobDescription,
  jobDescription,
  onJobDescriptionChange,
}: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">Question Type</h2>
        <button
          onClick={onToggleJobDescription}
          className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
            jobDescriptionMode
              ? 'bg-indigo-100 text-indigo-700'
              : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
          }`}
        >
          {jobDescriptionMode ? 'Using Job Description' : 'Use Job Description'}
        </button>
      </div>

      {jobDescriptionMode ? (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-700">
            Paste a job description to generate tailored questions
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => onJobDescriptionChange(e.target.value)}
            placeholder="Paste the job description or link here..."
            rows={6}
            className="w-full rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-900 placeholder-zinc-400 transition-colors focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => onSelect(cat.value)}
              className={`rounded-xl border-2 p-4 text-left transition-all ${
                selected === cat.value
                  ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                  : 'border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50'
              }`}
            >
              <div className="font-semibold text-zinc-900">{cat.label}</div>
              <div className="mt-1 text-sm text-zinc-500">{cat.description}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
