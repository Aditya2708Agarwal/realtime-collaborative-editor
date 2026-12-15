import OpenAI from 'openai';
import { env } from '../config/env.js';

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

type AiAction = 'summarize' | 'improve' | 'continue' | 'fix-grammar' | 'change-tone' | 'translate';

const SYSTEM_PROMPTS: Record<AiAction, string> = {
  summarize:
    'You are a concise summarizer. Summarize the given text in a few clear sentences. Return only the summary, no preamble.',
  improve:
    'You are a writing assistant. Improve the given text for clarity, readability, and flow while preserving the original meaning. Return only the improved text.',
  continue:
    'You are a writing assistant. Continue writing from where the given text ends. Match the existing style and tone. Write 2-3 natural follow-up sentences. Return only the continuation.',
  'fix-grammar':
    'You are a grammar checker. Fix all grammar, spelling, and punctuation errors in the given text. Return only the corrected text.',
  'change-tone':
    'You are a writing assistant. Rewrite the given text in the requested tone. Return only the rewritten text.',
  translate:
    'You are a translator. Translate the given text to the requested language. Return only the translated text.',
};

interface AiRequest {
  action: AiAction;
  text: string;
  tone?: string;
  language?: string;
}

export async function processAiRequest({ action, text, tone, language }: AiRequest): Promise<string> {
  if (!env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  let userMessage = text;
  if (action === 'change-tone' && tone) {
    userMessage = `Tone: ${tone}\n\nText:\n${text}`;
  }
  if (action === 'translate' && language) {
    userMessage = `Language: ${language}\n\nText:\n${text}`;
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPTS[action] },
      { role: 'user', content: userMessage },
    ],
    temperature: action === 'fix-grammar' ? 0.2 : 0.7,
    max_tokens: 1024,
  });

  const result = response.choices[0]?.message?.content;
  if (!result) throw new Error('No response from AI');
  return result.trim();
}
