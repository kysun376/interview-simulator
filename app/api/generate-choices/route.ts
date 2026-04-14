import { NextResponse } from 'next/server';
import { getAnthropicClient } from '@/lib/anthropic';
import {
  getChoiceGenerationSystemPrompt,
  getChoiceGenerationUserPrompt,
} from '@/lib/prompts';
import { GenerateChoicesRequest } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const body: GenerateChoicesRequest = await request.json();
    const { questionText, category } = body;

    if (!questionText) {
      return NextResponse.json(
        { error: 'questionText is required' },
        { status: 400 }
      );
    }

    const client = getAnthropicClient();

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: getChoiceGenerationSystemPrompt(),
      messages: [
        { role: 'user', content: getChoiceGenerationUserPrompt(questionText, category) },
      ],
    });

    const text =
      message.content[0].type === 'text' ? message.content[0].text : '';

    const cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
    const choices = JSON.parse(cleaned);

    const withIds = choices.map(
      (c: { label: string; text: string }, i: number) => ({
        id: `choice-${Date.now()}-${i}`,
        label: c.label,
        text: c.text,
      })
    );

    return NextResponse.json(withIds);
  } catch (error) {
    console.error('Error generating choices:', error);
    return NextResponse.json(
      { error: 'Failed to generate choices.' },
      { status: 500 }
    );
  }
}
