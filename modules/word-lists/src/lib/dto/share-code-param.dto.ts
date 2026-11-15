import { ApiProperty } from '@nestjs/swagger';
import { Matches } from 'class-validator';
import { SHARE_CODE_PATTERN } from '../utils/share-code';

export class ShareCodeParamDto {
  @ApiProperty({ example: 'aB3dE5fG' })
  @Matches(SHARE_CODE_PATTERN)
  shareCode!: string;
}
