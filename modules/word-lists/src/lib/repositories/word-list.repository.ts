import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository, PaginatedResult } from '@dual-dictionary/database';
import { WordList, WordListDocument } from '../schemas/word-list.schema';

@Injectable()
export class WordListRepository extends BaseRepository<WordListDocument> {
  constructor(
    @InjectModel(WordList.name)
    private readonly listModel: Model<WordListDocument>,
  ) {
    super(listModel);
  }

  async findByShareCode(shareCode: string): Promise<WordListDocument | null> {
    return this.listModel
      .findOne({
        shareCode,
        isDeleted: false,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
      })
      .exec();
  }

  async findByUser(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<WordListDocument>> {
    return this.findPaginated({ userId: new Types.ObjectId(userId) }, page, limit, { createdAt: -1 });
  }
}
