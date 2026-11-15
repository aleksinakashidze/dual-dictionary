import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { AppConfigService } from '@dual-dictionary/config';
import { AppLogger } from '@dual-dictionary/logger';
import {
  GeneratedWordSentences,
  SentenceGenerator,
  SentenceRequestItem,
} from '../interfaces/sentence-generator.interface';

export const SENTENCES_PER_WORD = 2;

const SYSTEM_PROMPT = `You write example sentences for a vocabulary-learning game (English ↔ Georgian).
For every input item write ${SENTENCES_PER_WORD} short, natural, everyday sentences (6-14 words) in the item's "lang" ("en" = English, "ka" = Georgian) that use "word" in the meaning given by "translation".
The translation may pack several alternatives separated by ◊ ; , / and may start with a part-of-speech tag (n, v, adj, adv...); use the most common meaning.
Rules:
- "answer" must be copied exactly, character for character, from your sentence: the form of the word you used (inflected forms are fine). It must appear in the sentence exactly once.
- The sentence context must make the missing word guessable for a learner.
- "translation" is a natural translation of the whole sentence into the other language (English → Georgian, Georgian → English).
- Return the items in the same order with "word" copied unchanged. No offensive, political or sensitive content.`;

const OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string' },
          sentences: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                sentence: { type: 'string' },
                answer: { type: 'string' },
                translation: { type: 'string' },
              },
              required: ['sentence', 'answer', 'translation'],
              additionalProperties: false,
            },
          },
        },
        required: ['word', 'sentences'],
        additionalProperties: false,
      },
    },
  },
  required: ['items'],
  additionalProperties: false,
} as const;

/** Claude-backed implementation of the SentenceGenerator port. */
@Injectable()
export class AnthropicSentenceGenerator implements SentenceGenerator {
  private client: Anthropic | null = null;

  constructor(
    private readonly config: AppConfigService,
    private readonly logger: AppLogger,
  ) {}

  async generate(items: SentenceRequestItem[]): Promise<GeneratedWordSentences[]> {
    if (!items.length) return [];
    const client = this.getClient();

    let response: Anthropic.Message;
    try {
      response = await client.messages.create({
        model: this.config.anthropicModel,
        max_tokens: 16000,
        system: SYSTEM_PROMPT,
        output_config: {
          effort: 'low',
          format: { type: 'json_schema', schema: OUTPUT_SCHEMA },
        },
        messages: [{ role: 'user', content: JSON.stringify({ items }) }],
      });
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) {
        this.logger.warn('Claude rate limit hit while generating sentences', 'Sentences');
      } else if (error instanceof Anthropic.APIError) {
        this.logger.error(`Claude API error ${error.status}`, error.message, 'Sentences');
      } else {
        this.logger.error('Sentence generation failed', String(error), 'Sentences');
      }
      throw new ServiceUnavailableException('Sentence generation is temporarily unavailable');
    }

    if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') {
      this.logger.warn(`Sentence generation stopped: ${response.stop_reason}`, 'Sentences');
      return [];
    }

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');

    try {
      const parsed = JSON.parse(text) as { items?: GeneratedWordSentences[] };
      return parsed.items ?? [];
    } catch {
      this.logger.error('Could not parse sentence JSON', text.slice(0, 500), 'Sentences');
      return [];
    }
  }

  private getClient(): Anthropic {
    const apiKey = this.config.anthropicApiKey;
    if (!apiKey) {
      throw new ServiceUnavailableException('AI sentences are not configured');
    }
    this.client ??= new Anthropic({ apiKey, maxRetries: 2, timeout: 120_000 });
    return this.client;
  }
}
