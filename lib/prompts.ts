import { QuestionCategory, Difficulty, Question, AnswerSubmission, UserProfile } from './types';

function profileContext(profile: UserProfile | null): string {
  if (!profile) return '';
  const parts: string[] = [];
  if (profile.industry) parts.push(`Industry: ${profile.industry}`);
  if (profile.experienceLevel) parts.push(`Experience: ${profile.experienceLevel}`);
  if (profile.targetRoles) parts.push(`Target roles: ${profile.targetRoles}`);
  if (profile.careerGoals) parts.push(`Career goals: ${profile.careerGoals}`);
  if (profile.strengths) parts.push(`Key strengths: ${profile.strengths}`);
  if (profile.areasToImprove) parts.push(`Areas to improve: ${profile.areasToImprove}`);

  if (parts.length === 0) return '';
  return `\n\nCandidate Profile:\n${parts.join('\n')}\nTailor your questions to this candidate's industry, experience level, and career trajectory.`;
}

const categoryDescriptions: Record<QuestionCategory, string> = {
  behavioral:
    'Behavioral interview questions that prompt candidates to share specific past experiences using the STAR method (Situation, Task, Action, Result). Focus on competencies like leadership, teamwork, conflict resolution, and problem-solving.',
  case: 'Open-ended case questions that test analytical thinking, business acumen, and structured problem-solving. These should present realistic business scenarios that require the candidate to break down a problem and propose solutions.',
  situational:
    'Situational judgment questions that present hypothetical workplace scenarios and ask how the candidate would handle them. Focus on decision-making, prioritization, ethics, and interpersonal skills.',
};

const difficultyGuidance: Record<Difficulty, string> = {
  easy: 'Generate straightforward questions about common workplace situations. The scenarios should be relatable and not require specialized knowledge.',
  medium:
    'Generate questions involving nuanced scenarios with competing priorities or tradeoffs. The candidate should need to demonstrate thoughtful analysis.',
  hard: 'Generate complex questions involving ambiguous, multi-stakeholder situations with no clear right answer. These should challenge even experienced professionals.',
};

export function getQuestionGenerationSystemPrompt(profile: UserProfile | null): string {
  return `You are an expert behavioral interviewer with 20 years of experience conducting interviews at top companies. You generate realistic, thoughtful interview questions that assess real competencies.${profileContext(profile)}

Important guidelines:
- Each question should be specific enough to elicit a detailed response
- Avoid generic or overly broad questions
- For behavioral questions, phrase them to prompt STAR-format responses (e.g., "Tell me about a time when...")
- For case questions, provide enough context for the candidate to work with
- For situational questions, describe a realistic scenario with enough detail

You MUST respond with valid JSON only — no markdown, no code fences, no extra text.`;
}

export function getQuestionGenerationUserPrompt(
  category: QuestionCategory,
  difficulty: Difficulty,
  count: number,
  jobDescription?: string
): string {
  let prompt = '';

  if (jobDescription) {
    prompt = `Based on the following job description, generate ${count} interview questions that assess the specific skills, competencies, and experiences required for this role.

Job Description:
${jobDescription}

Generate a mix of behavioral, case, and situational questions appropriate for this role.`;
  } else {
    prompt = `Generate ${count} ${category} interview questions.

Category: ${categoryDescriptions[category]}

Difficulty: ${difficultyGuidance[difficulty]}`;
  }

  prompt += `

Respond with a JSON array of objects. Each object must have:
- "text": the interview question (string)
- "followUp": an optional follow-up question to dig deeper (string or null)

Example format:
[
  {
    "text": "Tell me about a time when you had to lead a project with tight deadlines.",
    "followUp": "What would you do differently if you could go back?"
  }
]`;

  return prompt;
}

export function getChoiceGenerationSystemPrompt(): string {
  return `You are an expert at creating realistic multiple-choice answers for interview questions. Your choices should include one clearly strong answer, one clearly weak answer, and two plausible middle-ground options.

You MUST respond with valid JSON only — no markdown, no code fences, no extra text.`;
}

export function getChoiceGenerationUserPrompt(
  questionText: string,
  category: QuestionCategory
): string {
  return `Generate 4 multiple-choice answer options for this ${category} interview question:

"${questionText}"

Each option should be a realistic response a candidate might give. Make them substantive (2-4 sentences each).

Respond with a JSON array of 4 objects:
[
  { "label": "A", "text": "..." },
  { "label": "B", "text": "..." },
  { "label": "C", "text": "..." },
  { "label": "D", "text": "..." }
]`;
}

export function getFeedbackSystemPrompt(profile: UserProfile | null): string {
  let base = `You are a career coach providing constructive, actionable interview feedback. Your feedback should be specific and reference exact phrases or elements from the candidate's answer.

Scoring rubric:
- 1-3: Significant gaps — answer is vague, off-topic, or missing critical elements
- 4-6: Adequate — addresses the question but lacks depth or misses key points
- 7-8: Strong — well-structured, specific, and demonstrates relevant competencies
- 9-10: Exceptional — compelling, detailed, and demonstrates mastery`;

  if (profile) {
    const parts: string[] = [];
    if (profile.experienceLevel)
      parts.push(`Calibrate feedback to their ${profile.experienceLevel} experience level.`);
    if (profile.strengths)
      parts.push(`Acknowledge when they demonstrate their strengths: ${profile.strengths}.`);
    if (profile.areasToImprove)
      parts.push(
        `Pay special attention to coaching on: ${profile.areasToImprove}.`
      );
    if (parts.length > 0) {
      base += `\n\nCandidate context:\n${parts.join('\n')}`;
    }
  }

  base += `\n\nYou MUST respond with valid JSON only — no markdown, no code fences, no extra text.`;
  return base;
}

export function getFeedbackUserPrompt(question: Question, answer: AnswerSubmission): string {
  const answerText =
    answer.mode === 'freeform'
      ? answer.freeformText || '(no answer provided)'
      : answer.selectedChoiceText || '(no choice selected)';

  let prompt = `Evaluate this answer to an interview question.

Question: "${question.text}"
Category: ${question.category}
Answer: "${answerText}"`;

  if (question.category === 'behavioral') {
    prompt += `

This is a behavioral question. Evaluate the answer against the STAR framework:
- Situation: Did the candidate describe a specific context or scenario?
- Task: Did they explain their responsibility or goal?
- Action: Did they describe specific actions THEY took (using "I" not "we")?
- Result: Did they share a measurable or clear outcome?

Include a "starAnalysis" field in your response with an assessment for each STAR component.`;
  }

  prompt += `

Respond with a JSON object:
{
  "strengths": ["specific strength 1", "specific strength 2"],
  "improvements": ["specific improvement area 1", "specific improvement area 2"],
  ${question.category === 'behavioral' ? '"starAnalysis": { "situation": "assessment...", "task": "assessment...", "action": "assessment...", "result": "assessment..." },' : ''}
  "overallScore": 7,
  "summary": "A 2-3 sentence overall assessment."
}`;

  return prompt;
}
