export type QuestionCategory = 'behavioral' | 'case' | 'situational';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type AnswerMode = 'freeform' | 'multiple-choice';

export interface Question {
  id: string;
  text: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  followUp?: string;
}

export interface Choice {
  id: string;
  label: string;
  text: string;
}

export interface AnswerSubmission {
  questionId: string;
  mode: AnswerMode;
  freeformText?: string;
  selectedChoiceId?: string;
  selectedChoiceText?: string;
}

export interface STARAnalysis {
  situation: string;
  task: string;
  action: string;
  result: string;
}

export interface Feedback {
  questionId: string;
  strengths: string[];
  improvements: string[];
  starAnalysis?: STARAnalysis;
  overallScore: number;
  summary: string;
}

export interface UserProfile {
  industry?: string;
  experienceLevel?: string;
  careerGoals?: string;
  targetRoles?: string;
  strengths?: string;
  areasToImprove?: string;
}

export interface GenerateQuestionsRequest {
  category?: QuestionCategory;
  difficulty: Difficulty;
  count: number;
  jobDescription?: string;
}

export interface GenerateChoicesRequest {
  questionText: string;
  category: QuestionCategory;
}

export interface GenerateFeedbackRequest {
  question: Question;
  answer: AnswerSubmission;
}

export interface SessionData {
  questions: Question[];
  answers: Record<string, AnswerSubmission>;
  feedback: Record<string, Feedback>;
  category: QuestionCategory | null;
  difficulty: Difficulty | null;
  jobDescription: string | null;
}
