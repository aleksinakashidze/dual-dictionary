import { randomBytes } from 'crypto';

const ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Short, URL-safe, unambiguous (no 0/O/1/l/I) random code. */
export function generateShareCode(length = 8): string {
  const bytes = randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) code += ALPHABET[bytes[i] % ALPHABET.length];
  return code;
}

export const SHARE_CODE_PATTERN = /^[a-zA-Z0-9]{6,16}$/;
