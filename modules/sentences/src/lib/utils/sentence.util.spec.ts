import { BLANK, blankOut, normalizeWord } from './sentence.util';

describe('sentence.util', () => {
  describe('normalizeWord', () => {
    it('lowercases and collapses whitespace', () => {
      expect(normalizeWord('  Look   AFTER ')).toBe('look after');
    });
  });

  describe('blankOut', () => {
    it('replaces the answer with a blank (case-insensitive)', () => {
      expect(blankOut('Running every morning keeps me fit.', 'running')).toBe(
        `${BLANK} every morning keeps me fit.`,
      );
    });

    it('works with Georgian text', () => {
      expect(blankOut('ჩვენი სახლი დიდია.', 'სახლი')).toBe(`ჩვენი ${BLANK} დიდია.`);
    });

    it('returns null when the answer is missing', () => {
      expect(blankOut('I like tea.', 'coffee')).toBeNull();
    });

    it('returns null when the answer is ambiguous', () => {
      expect(blankOut('A cat saw another cat.', 'cat')).toBeNull();
    });

    it('returns null for an empty answer', () => {
      expect(blankOut('Anything.', '  ')).toBeNull();
    });
  });
});
