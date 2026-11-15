import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SentenceUsageDocument = SentenceUsage & Document;

/** Per-user daily counter of words sent to the AI (cache misses only). */
@Schema({ timestamps: true, collection: 'sentence_usage' })
export class SentenceUsage {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User' })
  userId!: Types.ObjectId;

  /** YYYY-MM-DD (UTC) */
  @Prop({ required: true })
  day!: string;

  @Prop({ default: 0 })
  words!: number;

  /** Old counters are cleaned up automatically. */
  @Prop({ type: Date, required: true })
  expiresAt!: Date;
}

export const SentenceUsageSchema = SchemaFactory.createForClass(SentenceUsage);
SentenceUsageSchema.index({ userId: 1, day: 1 }, { unique: true });
SentenceUsageSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
