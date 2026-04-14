'use client';

import { Feedback } from '@/lib/types';

interface Props {
  feedback: Feedback;
}

export default function FeedbackCard({ feedback }: Props) {
  const scoreColor =
    feedback.overallScore >= 7
      ? 'text-emerald-600 border-emerald-300 bg-emerald-50'
      : feedback.overallScore >= 4
      ? 'text-amber-600 border-amber-300 bg-amber-50'
      : 'text-rose-600 border-rose-300 bg-rose-50';

  return (
    <div className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <h3 className="text-lg font-semibold text-zinc-900">Feedback</h3>
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-full border-2 text-lg font-bold ${scoreColor}`}
        >
          {feedback.overallScore}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-zinc-600">{feedback.summary}</p>

      {feedback.strengths.length > 0 && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <h4 className="mb-2 text-sm font-semibold text-emerald-800">Strengths</h4>
          <ul className="space-y-1.5">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-emerald-700">
                <span className="mt-0.5 shrink-0">+</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.improvements.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h4 className="mb-2 text-sm font-semibold text-amber-800">Areas for Improvement</h4>
          <ul className="space-y-1.5">
            {feedback.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-amber-700">
                <span className="mt-0.5 shrink-0">-</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {feedback.starAnalysis && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-zinc-900">STAR Framework Analysis</h4>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                { key: 'situation', label: 'Situation', color: 'border-blue-200 bg-blue-50' },
                { key: 'task', label: 'Task', color: 'border-purple-200 bg-purple-50' },
                { key: 'action', label: 'Action', color: 'border-indigo-200 bg-indigo-50' },
                { key: 'result', label: 'Result', color: 'border-teal-200 bg-teal-50' },
              ] as const
            ).map(({ key, label, color }) => (
              <div key={key} className={`rounded-lg border p-3 ${color}`}>
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-zinc-600">
                  {label}
                </div>
                <div className="text-sm text-zinc-700">
                  {feedback.starAnalysis![key]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
