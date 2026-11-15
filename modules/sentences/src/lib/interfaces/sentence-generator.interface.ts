export type SentenceLang = 'en' | 'ka';

export interface SentenceRequestItem {
  /** Word being learned — sentences are written in its language. */
  word: string;
  /** Its (possibly packed) translation, used to pin the intended meaning. */
  translation: string;
  lang: SentenceLang;
}

export interface GeneratedSentence {
  /** Full sentence containing the word. */
  sentence: string;
  /** Exact (possibly inflected) form of the word as it appears in `sentence`. */
  answer: string;
  /** Translation of the whole sentence into the other language (hint). */
  translation: string;
}

export interface GeneratedWordSentences {
  word: string;
  sentences: GeneratedSentence[];
}

/** Port: anything that can write example sentences (Claude, a corpus, a stub in tests). */
export interface SentenceGenerator {
  generate(items: SentenceRequestItem[]): Promise<GeneratedWordSentences[]>;
}

export const SENTENCE_GENERATOR = Symbol('SENTENCE_GENERATOR');
