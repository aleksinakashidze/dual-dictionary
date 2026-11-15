import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiAuth,
  CurrentUser,
  JwtPayload,
  OptionalAuth,
  Public,
  Throttle,
} from '@dual-dictionary/common';
import { AppConfigService } from '@dual-dictionary/config';
import { WordSentencesResponseDto } from '@dual-dictionary/sentences';
import { WordListService } from '../services/word-list.service';
import { CreateWordListDto } from '../dto/create-word-list.dto';
import { WordListResponseDto } from '../dto/word-list-response.dto';
import { WordListPageQueryDto, WordListPageResponseDto } from '../dto/word-list-page.dto';
import { ShareCodeParamDto } from '../dto/share-code-param.dto';

@ApiTags('word-lists')
@Controller('word-lists')
export class WordListController {
  constructor(
    private readonly service: WordListService,
    private readonly config: AppConfigService,
  ) {}

  @Post()
  @Version('1')
  @OptionalAuth()
  @ApiAuth()
  @Throttle({ strict: { limit: 20, ttl: 60_000 } })
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Hand a word list over to the study website',
    description:
      'Works from the mobile app, extension or web. With a Bearer token the list is saved to the user ' +
      '(permanent, results count in statistics); anonymous lists expire after 7 days. ' +
      'Returns a share code and the study-site URL to open.',
  })
  async create(
    @Body() dto: CreateWordListDto,
    @CurrentUser() user?: JwtPayload,
  ): Promise<WordListResponseDto> {
    const list = await this.service.create(dto, user?.sub);
    return WordListResponseDto.from(list, this.config.studyAppUrl);
  }

  @Get()
  @Version('1')
  @ApiAuth()
  @ApiOperation({ summary: 'List the saved word lists of the current user (without items)' })
  async getMine(
    @CurrentUser('sub') userId: string,
    @Query() query: WordListPageQueryDto,
  ): Promise<WordListPageResponseDto> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const result = await this.service.getMine(userId, page, limit);
    return {
      items: result.data.map((d) => WordListResponseDto.from(d, this.config.studyAppUrl, false)),
      total: result.total,
      page,
      limit,
    };
  }

  @Get(':shareCode')
  @Version('1')
  @Public()
  @Throttle({ strict: { limit: 60, ttl: 60_000 } })
  @ApiOperation({ summary: 'Get a word list by its share code (used by the study website)' })
  async getByShareCode(@Param() params: ShareCodeParamDto): Promise<WordListResponseDto> {
    const list = await this.service.getByShareCode(params.shareCode);
    return WordListResponseDto.from(list, this.config.studyAppUrl);
  }

  @Post(':shareCode/sentences')
  @Version('1')
  @Public()
  @Throttle({ strict: { limit: 5, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'AI fill-in-the-blank sentences for a word list',
    description:
      'Available only for lists sent by a logged-in user (403 for anonymous lists). ' +
      'Sentences are cached per word; new ones count toward the list owner\'s daily AI limit.',
  })
  async sentences(@Param() params: ShareCodeParamDto): Promise<WordSentencesResponseDto> {
    return this.service.getSentences(params.shareCode);
  }

  @Delete(':id')
  @Version('1')
  @ApiAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete one of my word lists' })
  async remove(@CurrentUser('sub') userId: string, @Param('id') id: string): Promise<void> {
    await this.service.remove(userId, id);
  }
}
