'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import FeedbackCard from '@/components/FeedbackCard';
import { Question, Feedback, AnswerSubmission, SessionData } from '@/lib/types';

export default function ResultsPage() {
  const [session, setSession] = useState<SessionData | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem('interviewSession');
    if (stored) {
      try {
        setSession(JSON.parse(stored));
      } catch {
        setSession(null);
      }
    }
  }, []);

  if (!session || !session.questions.length) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Header />
        <main className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="text-2xl font-bold text-zinc-900">No Results Yet</h1>
          <p className="mt-2 text-zinc-500">Complete a practice session to see your results.</p>
          <Link
            href="/practice"
            className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Start Practicing
          </Link>
        </main>
      </div>
    );
  }

  const feedbackEntries = Object.values(session.feedback) as Feedback[];
  const avgScore =
    feedbackEntries.length > 0
      ? feedbackEntries.reduce((sum, f) => sum + f.overallScore, 0) / feedbackEntries.length
      : 0;

  const allStrengths = feedbackEntries.flatMap((f) => f.strengths);
  const allImprovements = feedbackEntries.flatMap((f) => f.improvements);

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="mx-auto max-w-3xl space-y-8 px-6 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900">Your Results</h1>
          <p className="mt-2 text-zinc-500">
            {feedbackEntries.length} questions answered
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
            <div className="text-3xl font-bold text-indigo-600">{avgScore.toFixed(1)}</div>
            <div className="mt-1 text-sm text-zinc-500">Average Score</div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
            <div className="text-3xl font-bold text-emerald-600">{allStrengths.length}</div>
            <div className="mt-1 text-sm text-zinc-500">Strengths Noted</div>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center">
            <div className="text-3xl font-bold text-amber-600">{allImprovements.length}</div>
            <div className="mt-1 text-sm text-zinc-500">Improvement Areas</div>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-zinc-900">Question-by-Question Review</h2>
          {session.questions.map((q: Question, i: number) => {
            const fb = session.feedback[q.id] as Feedback | undefined;
            const ans = session.answers[q.id] as AnswerSubmission | undefined;
            if (!fb) return null;
            return (
              <div key={q.id} className="space-y-3">
                <div className="rounded-lg border border-zinc-200 bg-white p-4">
                  <span className="text-sm font-medium text-zinc-400">Question {i + 1}</span>
                  <p className="mt-1 text-zinc-900">{q.text}</p>
                  {ans && (
                    <div className="mt-3 rounded-lg bg-zinc-50 p-3">
                      <span className="text-xs font-medium text-zinc-400">Your answer:</span>
                      <p className="mt-1 text-sm text-zinc-700">
                        {ans.mode === 'freeform' ? ans.freeformText : ans.selectedChoiceText}
                      </p>
                    </div>
                  )}
                </div>
                <FeedbackCard feedback={fb} />
              </div>
            );
          })}
        </div>

        <div className="flex gap-4">
          <Link
            href="/practice"
            className="flex-1 rounded-lg bg-indigo-600 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Practice Again
          </Link>
        </div>
      </main>
    </div>
  );
}
