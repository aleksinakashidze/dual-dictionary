import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { BaseSchema } from '@dual-dictionary/database';
import { SentenceLang } from '../interfaces/sentence-generator.interface';

export type ExampleSentenceDocument = ExampleSentence & Document;

export interface StoredSentence {
  sentence: string;
  answer: string;
  translation: string;
}

/** Cache of generated example sentences, shared by all users (keyed by word + language). */
@Schema({ timestamps: true, collection: 'example_sentences' })
export class ExampleSentence extends BaseSchema {
  @Prop({ required: true })
  normalizedWord!: string;

  @Prop({ required: true, type: String, enum: ['en', 'ka'] })
  lang!: SentenceLang;

  @Prop({ required: true, trim: true })
  word!: string;

  @Prop({
    type: [
      {
        _id: false,
        sentence: { type: String, required: true },
        answer: { type: String, required: true },
        translation: { type: String, required: true },
      },
    ],
    default: [],
  })
  sentences!: StoredSentence[];
}

export const ExampleSentenceSchema = SchemaFactory.createForClass(ExampleSentence);
ExampleSentenceSchema.index({ normalizedWord: 1, lang: 1 }, { unique: true });
