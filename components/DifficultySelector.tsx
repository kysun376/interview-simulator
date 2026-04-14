'use client';

import { Difficulty } from '@/lib/types';

const difficulties: { value: Difficulty; label: string; color: string; activeColor: string }[] = [
  {
    value: 'easy',
    label: 'Easy',
    color: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50',
    activeColor: 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-sm',
  },
  {
    value: 'medium',
    label: 'Medium',
    color: 'border-amber-200 text-amber-700 hover:bg-amber-50',
    activeColor: 'border-amber-500 bg-amber-50 text-amber-700 shadow-sm',
  },
  {
    value: 'hard',
    label: 'Hard',
    color: 'border-rose-200 text-rose-700 hover:bg-rose-50',
    activeColor: 'border-rose-500 bg-rose-50 text-rose-700 shadow-sm',
  },
];

interface Props {
  selected: Difficulty | null;
  onSelect: (difficulty: Difficulty) => void;
}

export default function DifficultySelector({ selected, onSelect }: Props) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-zinc-900">Difficulty</h2>
      <div className="flex gap-3">
        {difficulties.map((d) => (
          <button
            key={d.value}
            onClick={() => onSelect(d.value)}
            className={`rounded-full border-2 px-5 py-2 text-sm font-semibold transition-all ${
              selected === d.value ? d.activeColor : d.color
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}
