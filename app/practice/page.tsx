'use client';

import { useReducer, useCallback, useEffect } from 'react';
import Header from '@/components/Header';
import CategorySelector from '@/components/CategorySelector';
import DifficultySelector from '@/components/DifficultySelector';
import QuestionCard from '@/components/QuestionCard';
import FeedbackCard from '@/components/FeedbackCard';
import LoadingSpinner from '@/components/LoadingSpinner';
import {
  Question,
  QuestionCategory,
  Difficulty,
  AnswerMode,
  Choice,
  Feedback,
  AnswerSubmission,
} from '@/lib/types';

interface State {
  step: 'config' | 'practice' | 'complete';
  category: QuestionCategory | null;
  difficulty: Difficulty | null;
  jobDescriptionMode: boolean;
  jobDescription: string;
  questions: Question[];
  currentIndex: number;
  answerMode: AnswerMode;
  freeformText: string;
  choices: Record<string, Choice[]>;
  selectedChoiceId: string | null;
  answers: Record<string, AnswerSubmission>;
  feedback: Record<string, Feedback>;
  loading: boolean;
  loadingChoices: boolean;
  submitting: boolean;
  error: string | null;
}

type Action =
  | { type: 'SET_CATEGORY'; category: QuestionCategory }
  | { type: 'SET_DIFFICULTY'; difficulty: Difficulty }
  | { type: 'TOGGLE_JD_MODE' }
  | { type: 'SET_JOB_DESCRIPTION'; text: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_QUESTIONS'; questions: Question[] }
  | { type: 'SET_ANSWER_MODE'; mode: AnswerMode }
  | { type: 'SET_FREEFORM_TEXT'; text: string }
  | { type: 'SET_LOADING_CHOICES'; loading: boolean }
  | { type: 'SET_CHOICES'; questionId: string; choices: Choice[] }
  | { type: 'SELECT_CHOICE'; choiceId: string }
  | { type: 'SET_SUBMITTING'; submitting: boolean }
  | { type: 'SET_FEEDBACK'; questionId: string; feedback: Feedback }
  | { type: 'SAVE_ANSWER'; answer: AnswerSubmission }
  | { type: 'NEXT_QUESTION' }
  | { type: 'FINISH' }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'RESET' };

const initialState: State = {
  step: 'config',
  category: null,
  difficulty: null,
  jobDescriptionMode: false,
  jobDescription: '',
  questions: [],
  currentIndex: 0,
  answerMode: 'freeform',
  freeformText: '',
  choices: {},
  selectedChoiceId: null,
  answers: {},
  feedback: {},
  loading: false,
  loadingChoices: false,
  submitting: false,
  error: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_CATEGORY':
      return { ...state, category: action.category };
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.difficulty };
    case 'TOGGLE_JD_MODE':
      return { ...state, jobDescriptionMode: !state.jobDescriptionMode, category: null };
    case 'SET_JOB_DESCRIPTION':
      return { ...state, jobDescription: action.text };
    case 'SET_LOADING':
      return { ...state, loading: action.loading, error: null };
    case 'SET_QUESTIONS':
      return { ...state, questions: action.questions, step: 'practice', loading: false };
    case 'SET_ANSWER_MODE':
      return { ...state, answerMode: action.mode, selectedChoiceId: null };
    case 'SET_FREEFORM_TEXT':
      return { ...state, freeformText: action.text };
    case 'SET_LOADING_CHOICES':
      return { ...state, loadingChoices: action.loading };
    case 'SET_CHOICES':
      return {
        ...state,
        choices: { ...state.choices, [action.questionId]: action.choices },
        loadingChoices: false,
      };
    case 'SELECT_CHOICE':
      return { ...state, selectedChoiceId: action.choiceId };
    case 'SET_SUBMITTING':
      return { ...state, submitting: action.submitting };
    case 'SAVE_ANSWER':
      return { ...state, answers: { ...state.answers, [action.answer.questionId]: action.answer } };
    case 'SET_FEEDBACK':
      return {
        ...state,
        feedback: { ...state.feedback, [action.questionId]: action.feedback },
        submitting: false,
      };
    case 'NEXT_QUESTION': {
      const nextIndex = state.currentIndex + 1;
      if (nextIndex >= state.questions.length) {
        return { ...state, step: 'complete' };
      }
      return {
        ...state,
        currentIndex: nextIndex,
        answerMode: 'freeform',
        freeformText: '',
        selectedChoiceId: null,
      };
    }
    case 'FINISH':
      return { ...state, step: 'complete' };
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false, submitting: false };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export default function PracticePage() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Save session to sessionStorage when practice completes
  useEffect(() => {
    if (state.step === 'complete') {
      sessionStorage.setItem(
        'interviewSession',
        JSON.stringify({
          questions: state.questions,
          answers: state.answers,
          feedback: state.feedback,
          category: state.category,
          difficulty: state.difficulty,
          jobDescription: state.jobDescription,
        })
      );
    }
  }, [state.step, state.questions, state.answers, state.feedback, state.category, state.difficulty, state.jobDescription]);

  const currentQuestion = state.questions[state.currentIndex];
  const currentFeedback = currentQuestion ? state.feedback[currentQuestion.id] : null;
  const currentChoices = currentQuestion ? state.choices[currentQuestion.id] || [] : [];

  const generateQuestions = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', loading: true });
    try {
      const res = await fetch('/api/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: state.jobDescriptionMode ? undefined : state.category,
          difficulty: state.difficulty || 'medium',
          count: 5,
          jobDescription: state.jobDescriptionMode ? state.jobDescription : undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate questions');
      }
      const questions = await res.json();
      dispatch({ type: 'SET_QUESTIONS', questions });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: (err as Error).message });
    }
  }, [state.category, state.difficulty, state.jobDescriptionMode, state.jobDescription]);

  const loadChoices = useCallback(
    async (question: Question) => {
      if (state.choices[question.id]) return;
      dispatch({ type: 'SET_LOADING_CHOICES', loading: true });
      try {
        const res = await fetch('/api/generate-choices', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionText: question.text,
            category: question.category,
          }),
        });
        if (!res.ok) throw new Error('Failed to generate choices');
        const choices = await res.json();
        dispatch({ type: 'SET_CHOICES', questionId: question.id, choices });
      } catch {
        dispatch({ type: 'SET_LOADING_CHOICES', loading: false });
      }
    },
    [state.choices]
  );

  const handleAnswerModeChange = useCallback(
    (mode: AnswerMode) => {
      dispatch({ type: 'SET_ANSWER_MODE', mode });
      if (mode === 'multiple-choice' && currentQuestion) {
        loadChoices(currentQuestion);
      }
    },
    [currentQuestion, loadChoices]
  );

  const submitAnswer = useCallback(async () => {
    if (!currentQuestion) return;

    const selectedChoice = currentChoices.find((c) => c.id === state.selectedChoiceId);

    const answer: AnswerSubmission = {
      questionId: currentQuestion.id,
      mode: state.answerMode,
      freeformText: state.answerMode === 'freeform' ? state.freeformText : undefined,
      selectedChoiceId: state.answerMode === 'multiple-choice' ? state.selectedChoiceId || undefined : undefined,
      selectedChoiceText: selectedChoice?.text,
    };

    dispatch({ type: 'SAVE_ANSWER', answer });
    dispatch({ type: 'SET_SUBMITTING', submitting: true });

    try {
      const res = await fetch('/api/generate-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion, answer }),
      });
      if (!res.ok) throw new Error('Failed to generate feedback');
      const feedback = await res.json();
      dispatch({ type: 'SET_FEEDBACK', questionId: currentQuestion.id, feedback });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', error: (err as Error).message });
    }
  }, [currentQuestion, currentChoices, state.answerMode, state.freeformText, state.selectedChoiceId]);

  const canSubmit =
    state.answerMode === 'freeform'
      ? state.freeformText.trim().length > 10
      : state.selectedChoiceId !== null;

  const canGenerate = state.jobDescriptionMode
    ? state.jobDescription.trim().length > 20
    : state.category !== null;

  // CONFIG STEP
  if (state.step === 'config') {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Header />
        <main className="mx-auto max-w-3xl px-6 py-12">
          <h1 className="text-2xl font-bold text-zinc-900">Set Up Your Practice</h1>
          <p className="mt-2 text-zinc-500">
            Choose your question type and difficulty, or paste a job description for tailored questions.
          </p>

          <div className="mt-8 space-y-8">
            <CategorySelector
              selected={state.category}
              onSelect={(cat) => dispatch({ type: 'SET_CATEGORY', category: cat })}
              jobDescriptionMode={state.jobDescriptionMode}
              onToggleJobDescription={() => dispatch({ type: 'TOGGLE_JD_MODE' })}
              jobDescription={state.jobDescription}
              onJobDescriptionChange={(text) =>
                dispatch({ type: 'SET_JOB_DESCRIPTION', text })
              }
            />

            <DifficultySelector
              selected={state.difficulty}
              onSelect={(d) => dispatch({ type: 'SET_DIFFICULTY', difficulty: d })}
            />

            {state.error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                {state.error}
              </div>
            )}

            <button
              onClick={generateQuestions}
              disabled={!canGenerate || state.loading}
              className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500"
            >
              {state.loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Generating Questions...
                </span>
              ) : (
                'Generate Questions'
              )}
            </button>
          </div>
        </main>
      </div>
    );
  }

  // PRACTICE STEP
  if (state.step === 'practice' && currentQuestion) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Header />
        <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
          <QuestionCard
            question={currentQuestion}
            questionNumber={state.currentIndex + 1}
            totalQuestions={state.questions.length}
            answerMode={state.answerMode}
            onAnswerModeChange={handleAnswerModeChange}
            freeformText={state.freeformText}
            onFreeformChange={(text) => dispatch({ type: 'SET_FREEFORM_TEXT', text })}
            choices={currentChoices}
            selectedChoiceId={state.selectedChoiceId}
            onChoiceSelect={(id) => dispatch({ type: 'SELECT_CHOICE', choiceId: id })}
            loadingChoices={state.loadingChoices}
            onSubmit={submitAnswer}
            submitting={state.submitting}
            canSubmit={canSubmit}
          />

          {state.error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              {state.error}
            </div>
          )}

          {currentFeedback && (
            <>
              <FeedbackCard feedback={currentFeedback} />
              <button
                onClick={() => dispatch({ type: 'NEXT_QUESTION' })}
                className="w-full rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {state.currentIndex + 1 < state.questions.length
                  ? 'Next Question'
                  : 'View Results'}
              </button>
            </>
          )}
        </main>
      </div>
    );
  }

  // COMPLETE STEP
  if (state.step === 'complete') {
    const feedbackEntries = Object.values(state.feedback);
    const avgScore =
      feedbackEntries.length > 0
        ? feedbackEntries.reduce((sum, f) => sum + f.overallScore, 0) / feedbackEntries.length
        : 0;

    return (
      <div className="min-h-screen bg-zinc-50">
        <Header />
        <main className="mx-auto max-w-3xl space-y-8 px-6 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-zinc-900">Session Complete</h1>
            <p className="mt-2 text-zinc-500">
              You answered {feedbackEntries.length} questions with an average score of{' '}
              <span className="font-semibold text-indigo-600">{avgScore.toFixed(1)}</span> / 10
            </p>
          </div>

          <div className="space-y-6">
            {state.questions.map((q, i) => {
              const fb = state.feedback[q.id];
              if (!fb) return null;
              return (
                <div key={q.id} className="space-y-3">
                  <div className="rounded-lg border border-zinc-200 bg-white p-4">
                    <span className="text-sm font-medium text-zinc-400">Question {i + 1}</span>
                    <p className="mt-1 text-zinc-900">{q.text}</p>
                  </div>
                  <FeedbackCard feedback={fb} />
                </div>
              );
            })}
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => dispatch({ type: 'RESET' })}
              className="flex-1 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Practice Again
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <LoadingSpinner text="Loading..." />
      </main>
    </div>
  );
}
