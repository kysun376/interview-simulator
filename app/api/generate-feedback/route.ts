import { NextResponse } from 'next/server';
import { getAnthropicClient } from '@/lib/anthropic';
import { getUserProfile } from '@/lib/personalization';
import { getFeedbackSystemPrompt, getFeedbackUserPrompt } from '@/lib/prompts';
import { GenerateFeedbackRequest } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body: GenerateFeedbackRequest = await request.json();
    const { question, answer } = body;

    if (!question || !answer) {
      return NextResponse.json(
        { error: 'question and answer are required' },
        { status: 400 }
      );
    }

    const profile = getUserProfile();
    const client = getAnthropicClient();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: getFeedbackSystemPrompt(profile),
      messages: [{ role: 'user', content: getFeedbackUserPrompt(question, answer) }],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';

    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const feedback = JSON.parse(cleaned);

    return NextResponse.json({
      questionId: question.id,
      strengths: feedback.strengths || [],
      improvements: feedback.improvements || [],
      starAnalysis: feedback.starAnalysis || null,
      overallScore: feedback.overallScore || 5,
      summary: feedback.summary || '',
    });
  } catch (error) {
    console.error('Error generating feedback:', error);
    return NextResponse.json(
      { error: 'Failed to generate feedback.' },
      { status: 500 }
    );
  }
}
