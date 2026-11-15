import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BaseSchema } from '@dual-dictionary/database';
import { DirectionEnum } from '@dual-dictionary/dictionary';

export type WordListDocument = WordList & Document;

export interface WordListItem {
  word: string;
  translation: string;
  direction: DirectionEnum;
}

/** A word list handed over to the study/games website via a short share code. */
@Schema({ timestamps: true, collection: 'word_lists' })
export class WordList extends BaseSchema {
  @Prop({ required: true, unique: true })
  shareCode!: string;

  @Prop({ type: Types.ObjectId, ref: 'User', default: null })
  userId!: Types.ObjectId | null;

  @Prop({ type: String, trim: true, default: null, maxlength: 120 })
  title!: string | null;

  @Prop({
    type: [
      {
        _id: false,
        word: { type: String, required: true, trim: true },
        translation: { type: String, required: true, trim: true },
        direction: { type: String, enum: DirectionEnum, required: true },
      },
    ],
    default: [],
  })
  items!: WordListItem[];

  /** Anonymous lists expire (TTL index); lists owned by a user are kept. */
  @Prop({ type: Date, default: null })
  expiresAt!: Date | null;
}

export const WordListSchema = SchemaFactory.createForClass(WordList);
WordListSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
WordListSchema.index({ userId: 1, createdAt: -1 });
