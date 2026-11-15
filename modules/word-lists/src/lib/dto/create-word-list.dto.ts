import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { DirectionEnum } from '@dual-dictionary/dictionary';

export const WORD_LIST_MAX_ITEMS = 500;

export class WordListItemDto {
  @ApiProperty({ example: 'house' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  word!: string;

  @ApiProperty({ example: 'სახლი' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  translation!: string;

  @ApiProperty({ enum: DirectionEnum })
  @IsEnum(DirectionEnum)
  direction!: DirectionEnum;
}

export class CreateWordListDto {
  @ApiPropertyOptional({ example: 'Chapter 3 words' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @ApiProperty({ type: [WordListItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(WORD_LIST_MAX_ITEMS)
  @ValidateNested({ each: true })
  @Type(() => WordListItemDto)
  items!: WordListItemDto[];
}
