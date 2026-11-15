import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExampleSentence, ExampleSentenceSchema } from './schemas/example-sentence.schema';
import { SentenceUsage, SentenceUsageSchema } from './schemas/sentence-usage.schema';
import { ExampleSentenceRepository } from './repositories/example-sentence.repository';
import { SentencesService } from './services/sentences.service';
import { SENTENCE_GENERATOR } from './interfaces/sentence-generator.interface';
import { AnthropicSentenceGenerator } from './infrastructure/anthropic-sentence.generator';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ExampleSentence.name, schema: ExampleSentenceSchema },
      { name: SentenceUsage.name, schema: SentenceUsageSchema },
    ]),
  ],
  providers: [
    ExampleSentenceRepository,
    SentencesService,
    { provide: SENTENCE_GENERATOR, useClass: AnthropicSentenceGenerator },
  ],
  exports: [SentencesService],
})
export class SentencesModule {}
