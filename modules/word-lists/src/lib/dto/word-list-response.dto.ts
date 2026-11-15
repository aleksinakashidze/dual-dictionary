import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DirectionEnum } from '@dual-dictionary/dictionary';
import { WordListDocument } from '../schemas/word-list.schema';

export class WordListItemResponseDto {
  @ApiProperty() word!: string;
  @ApiProperty() translation!: string;
  @ApiProperty({ enum: DirectionEnum }) direction!: DirectionEnum;
}

export class WordListResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() shareCode!: string;
  @ApiProperty({ description: 'Study website link that opens this list' }) url!: string;
  @ApiPropertyOptional({ nullable: true }) title!: string | null;
  @ApiProperty() itemCount!: number;
  @ApiProperty({ type: [WordListItemResponseDto] }) items!: WordListItemResponseDto[];
  @ApiPropertyOptional({ nullable: true }) expiresAt!: Date | null;
  @ApiProperty() createdAt!: Date;

  static from(doc: WordListDocument, studyAppUrl: string, withItems = true): WordListResponseDto {
    return {
      id: doc._id.toString(),
      shareCode: doc.shareCode,
      url: `${studyAppUrl.replace(/\/+$/, '')}/play/${doc.shareCode}`,
      title: doc.title ?? null,
      itemCount: doc.items.length,
      items: withItems
        ? doc.items.map((i) => ({
            word: i.word,
            translation: i.translation,
            direction: i.direction,
          }))
        : [],
      expiresAt: doc.expiresAt ?? null,
      createdAt: doc.createdAt,
    };
  }
}
