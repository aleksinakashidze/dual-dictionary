import { AppConfigService } from '@dual-dictionary/config';
import { SentenceGenerator } from '../interfaces/sentence-generator.interface';
import { ExampleSentenceRepository } from '../repositories/example-sentence.repository';
import { SentencesService } from './sentences.service';

const USER_ID = '507f1f77bcf86cd799439011';

describe('SentencesService', () => {
  let repo: jest.Mocked<Pick<ExampleSentenceRepository, 'findMany' | 'upsert' | 'getUsage' | 'addUsage'>>;
  let generator: jest.Mocked<SentenceGenerator>;
  let service: SentencesService;
  const limit = { value: 50 };

  beforeEach(() => {
    repo = {
      findMany: jest.fn().mockResolvedValue([]),
      upsert: jest.fn().mockResolvedValue(undefined),
      getUsage: jest.fn().mockResolvedValue(0),
      addUsage: jest.fn().mockResolvedValue(undefined),
    };
    generator = { generate: jest.fn() };
    limit.value = 50;
    const config = {
      get sentencesDailyLimit() {
        return limit.value;
      },
    } as AppConfigService;
    service = new SentencesService(repo as unknown as ExampleSentenceRepository, config, generator);
  });

  it('serves cached sentences without calling the AI', async () => {
    repo.findMany.mockResolvedValue([
      {
        normalizedWord: 'house',
        lang: 'en',
        sentences: [{ sentence: 'Our house is big.', answer: 'house', translation: 'ჩვენი სახლი დიდია.' }],
      },
    ] as never);

    const result = await service.getForWords([{ word: 'House', translation: 'სახლი', lang: 'en' }], USER_ID);

    expect(generator.generate).not.toHaveBeenCalled();
    expect(repo.addUsage).not.toHaveBeenCalled();
    expect(result.items[0].sentences[0].blankedSentence).toBe('Our _____ is big.');
    expect(result.missing).toEqual([]);
  });

  it('generates missing words, stores valid sentences and drops broken ones', async () => {
    generator.generate.mockResolvedValue([
      {
        word: 'run',
        sentences: [
          { sentence: 'I ran to the bus stop.', answer: 'ran', translation: 'ავტობუსის გაჩერებამდე ვირბინე.' },
          { sentence: 'No answer here.', answer: 'run', translation: 'x' },
        ],
      },
    ]);

    const result = await service.getForWords([{ word: 'run', translation: 'v რბენა', lang: 'en' }], USER_ID);

    expect(repo.addUsage).toHaveBeenCalledWith(USER_ID, expect.any(String), 1);
    expect(repo.upsert).toHaveBeenCalledWith('run', 'en', 'run', [
      { sentence: 'I ran to the bus stop.', answer: 'ran', translation: 'ავტობუსის გაჩერებამდე ვირბინე.' },
    ]);
    expect(result.items[0].sentences).toHaveLength(1);
  });

  it('deduplicates words before generating', async () => {
    generator.generate.mockResolvedValue([]);
    await service.getForWords(
      [
        { word: 'Tea', translation: 'ჩაი', lang: 'en' },
        { word: 'tea ', translation: 'ჩაი', lang: 'en' },
      ],
      USER_ID,
    );
    expect(generator.generate).toHaveBeenCalledWith([{ word: 'Tea', translation: 'ჩაი', lang: 'en' }]);
  });

  it('stops at the daily limit and reports missing words', async () => {
    limit.value = 1;
    repo.getUsage.mockResolvedValue(1);

    const result = await service.getForWords([{ word: 'cat', translation: 'კატა', lang: 'en' }], USER_ID);

    expect(generator.generate).not.toHaveBeenCalled();
    expect(result.limitReached).toBe(true);
    expect(result.missing).toEqual(['cat']);
  });
});
