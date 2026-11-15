import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SentenceLang } from '../interfaces/sentence-generator.interface';
import {
  ExampleSentence,
  ExampleSentenceDocument,
  StoredSentence,
} from '../schemas/example-sentence.schema';
import { SentenceUsage, SentenceUsageDocument } from '../schemas/sentence-usage.schema';

const USAGE_RETENTION_MS = 3 * 24 * 60 * 60 * 1000;

@Injectable()
export class ExampleSentenceRepository {
  constructor(
    @InjectModel(ExampleSentence.name)
    private readonly sentenceModel: Model<ExampleSentenceDocument>,
    @InjectModel(SentenceUsage.name)
    private readonly usageModel: Model<SentenceUsageDocument>,
  ) {}

  async findMany(keys: { normalizedWord: string; lang: SentenceLang }[]): Promise<ExampleSentenceDocument[]> {
    if (!keys.length) return [];
    return this.sentenceModel
      .find({ isDeleted: false, $or: keys.map((k) => ({ normalizedWord: k.normalizedWord, lang: k.lang })) })
      .exec();
  }

  async upsert(normalizedWord: string, lang: SentenceLang, word: string, sentences: StoredSentence[]): Promise<void> {
    await this.sentenceModel
      .updateOne(
        { normalizedWord, lang },
        { $set: { word, sentences, isDeleted: false } },
        { upsert: true },
      )
      .exec();
  }

  async getUsage(userId: string, day: string): Promise<number> {
    const doc = await this.usageModel.findOne({ userId: new Types.ObjectId(userId), day }).lean().exec();
    return doc?.words ?? 0;
  }

  async addUsage(userId: string, day: string, words: number): Promise<void> {
    await this.usageModel
      .updateOne(
        { userId: new Types.ObjectId(userId), day },
        {
          $inc: { words },
          $setOnInsert: { expiresAt: new Date(Date.now() + USAGE_RETENTION_MS) },
        },
        { upsert: true },
      )
      .exec();
  }
}
