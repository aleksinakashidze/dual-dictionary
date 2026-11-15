export const BLANK = '_____';

/** Lowercase, trimmed, collapsed whitespace — cache key for a word. */
export function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Replaces the single occurrence of `answer` in `sentence` with a blank.
 * Returns null when the answer is missing or ambiguous (appears more than once),
 * so a broken sentence never reaches the game.
 */
export function blankOut(sentence: string, answer: string): string | null {
  const needle = answer.trim();
  if (!needle) return null;
  const lower = sentence.toLowerCase();
  const target = needle.toLowerCase();
  const first = lower.indexOf(target);
  if (first === -1 || lower.indexOf(target, first + target.length) !== -1) return null;
  return sentence.slice(0, first) + BLANK + sentence.slice(first + needle.length);
}
