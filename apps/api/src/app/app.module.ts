import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { join } from 'path';
import { ConfigModule } from '@dual-dictionary/config';
import { LoggerModule } from '@dual-dictionary/logger';
import { DatabaseModule } from '@dual-dictionary/database';
import { CommonModule } from '@dual-dictionary/common';
import { I18nCoreModule } from '@dual-dictionary/i18n';
import { AuthModule } from '@dual-dictionary/auth';
import { UsersModule } from '@dual-dictionary/users';
import { HealthModule } from '@dual-dictionary/health';
import { DictionaryApiModule } from '../modules/dictionary/dictionary-api.module';
import { StudyListApiModule } from '../modules/study-list/study-list-api.module';
import { QuizApiModule } from '../modules/quiz/quiz-api.module';
import { PdfLibraryApiModule } from '../modules/pdf-library/pdf-library-api.module';
import { FeedbackApiModule } from '../modules/feedback/feedback-api.module';
import { WordListsApiModule } from '../modules/word-lists/word-lists-api.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule,
    LoggerModule,
    DatabaseModule,
    CommonModule,
    I18nCoreModule.forRoot(join(__dirname, 'i18n')),
    UsersModule,
    AuthModule,
    HealthModule,
    DictionaryApiModule,
    StudyListApiModule,
    QuizApiModule,
    PdfLibraryApiModule,
    FeedbackApiModule,
    WordListsApiModule,
    ThrottlerModule.forRoot([
      { name: 'default', ttl: 60_000, limit: 100 },
      { name: 'strict',  ttl: 60_000, limit: 10  },
    ]),
  ],
  controllers: [AppController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
