import { Module } from '@nestjs/common';
import { WordListController, WordListsModule } from '@dual-dictionary/word-lists';

@Module({
  imports: [WordListsModule],
  controllers: [WordListController],
})
export class WordListsApiModule {}
