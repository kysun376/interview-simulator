import { NextResponse } from 'next/server';
import { getAnthropicClient } from '@/lib/anthropic';
import { getUserProfile } from '@/lib/personalization';
import {
  getQuestionGenerationSystemPrompt,
  getQuestionGenerationUserPrompt,
} from '@/lib/prompts';
import { GenerateQuestionsRequest } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body: GenerateQuestionsRequest = await request.json();
    const { category, difficulty, count = 5, jobDescription } = body;

    if (!category && !jobDescription) {
      return NextResponse.json(
        { error: 'Either category or jobDescription is required' },
        { status: 400 }
      );
    }

    const profile = getUserProfile();
    const client = getAnthropicClient();

    const systemPrompt = getQuestionGenerationSystemPrompt(profile);
    const userPrompt = getQuestionGenerationUserPrompt(
      category || 'behavioral',
      difficulty,
      count,
      jobDescription
    );

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';

    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const questions = JSON.parse(cleaned);

    const withMetadata = questions.map(
      (q: { text: string; followUp?: string }, i: number) => ({
        id: `q-${Date.now()}-${i}`,
        text: q.text,
        category: category || 'behavioral',
        difficulty,
        followUp: q.followUp || null,
      })
    );

    return NextResponse.json(withMetadata);
  } catch (error) {
    console.error('Error generating questions:', error);
    return NextResponse.json(
      { error: 'Failed to generate questions. Check your API key.' },
      { status: 500 }
    );
  }
}
