import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { PaginatedResult } from '@dual-dictionary/database';
import { DirectionEnum } from '@dual-dictionary/dictionary';
import { SentencesService, WordSentencesResponseDto } from '@dual-dictionary/sentences';
import { WordListRepository } from '../repositories/word-list.repository';
import { WordListDocument } from '../schemas/word-list.schema';
import { CreateWordListDto } from '../dto/create-word-list.dto';
import { generateShareCode } from '../utils/share-code';

/** Anonymous lists live for 7 days; lists of logged-in users are permanent. */
export const ANONYMOUS_LIST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_CODE_ATTEMPTS = 5;

@Injectable()
export class WordListService {
  constructor(
    private readonly repo: WordListRepository,
    private readonly sentences: SentencesService,
  ) {}

  async create(dto: CreateWordListDto, userId?: string): Promise<WordListDocument> {
    const base = {
      userId: userId ? new Types.ObjectId(userId) : null,
      title: dto.title?.trim() || null,
      items: dto.items.map((i) => ({
        word: i.word.trim(),
        translation: i.translation.trim(),
        direction: i.direction,
      })),
      expiresAt: userId ? null : new Date(Date.now() + ANONYMOUS_LIST_TTL_MS),
    };

    for (let attempt = 1; ; attempt++) {
      try {
        return await this.repo.create({
          ...base,
          shareCode: generateShareCode(),
        } as Partial<WordListDocument>);
      } catch (err) {
        const duplicate = (err as { code?: number }).code === 11000;
        if (!duplicate || attempt >= MAX_CODE_ATTEMPTS) throw err;
      }
    }
  }

  async getByShareCode(shareCode: string): Promise<WordListDocument> {
    const list = await this.repo.findByShareCode(shareCode);
    if (!list) throw new NotFoundException('Word list not found or expired');
    return list;
  }

  /** AI sentences are a perk of logged-in senders; the owner's daily limit is charged. */
  async getSentences(shareCode: string): Promise<WordSentencesResponseDto> {
    const list = await this.getByShareCode(shareCode);
    if (!list.userId) {
      throw new ForbiddenException('AI sentences are available only for lists sent by a logged-in user');
    }
    return this.sentences.getForWords(
      list.items.map((i) => ({
        word: i.word,
        translation: i.translation,
        // sentences are written in the language of the word being learned
        lang: i.direction === DirectionEnum.EnKa ? 'en' : 'ka',
      })),
      list.userId.toString(),
    );
  }

  async getMine(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<WordListDocument>> {
    return this.repo.findByUser(userId, page, limit);
  }

  async remove(userId: string, id: string): Promise<void> {
    const list = Types.ObjectId.isValid(id) ? await this.repo.findById(id) : null;
    if (!list || list.userId?.toString() !== userId) {
      throw new NotFoundException('Word list not found');
    }
    await this.repo.softDelete(id);
  }
}
