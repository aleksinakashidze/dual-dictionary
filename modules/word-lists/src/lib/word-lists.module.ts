import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SentencesModule } from '@dual-dictionary/sentences';
import { WordList, WordListSchema } from './schemas/word-list.schema';
import { WordListRepository } from './repositories/word-list.repository';
import { WordListService } from './services/word-list.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: WordList.name, schema: WordListSchema }]),
    SentencesModule,
  ],
  providers: [WordListRepository, WordListService],
  exports: [WordListService],
})
export class WordListsModule {}
