import { ApiProperty } from '@nestjs/swagger';

export class SentenceDto {
  @ApiProperty({ example: 'We bought a new house last year.' })
  sentence!: string;

  @ApiProperty({ example: 'We bought a new _____ last year.' })
  blankedSentence!: string;

  @ApiProperty({ example: 'house', description: 'Exact form that fills the blank' })
  answer!: string;

  @ApiProperty({ example: 'შარშან ახალი სახლი ვიყიდეთ.' })
  translation!: string;
}

export class WordSentencesDto {
  @ApiProperty() word!: string;
  @ApiProperty({ enum: ['en', 'ka'] }) lang!: 'en' | 'ka';
  @ApiProperty({ type: [SentenceDto] }) sentences!: SentenceDto[];
}

export class WordSentencesResponseDto {
  @ApiProperty({ type: [WordSentencesDto] })
  items!: WordSentencesDto[];

  @ApiProperty({ description: 'Words for which no sentence is available (limit reached or generation failed)' })
  missing!: string[];

  @ApiProperty({ description: 'True when the daily AI limit of the list owner stopped generation' })
  limitReached!: boolean;
}
