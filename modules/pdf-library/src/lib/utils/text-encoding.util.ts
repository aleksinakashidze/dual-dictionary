const GEORGIAN_RE = /[Ⴀ-ჿ]/;
const UTF8_MOJIBAKE_RE = /[\u0080-\u009FÀ-ÿ]/;
const PERCENT_ENCODED_RE = /%[0-9A-Fa-f]{2}/;

/**
 * Repairs file names/titles that arrive mangled from multipart uploads:
 * - percent-encoded names (Android document providers, e.g. "%E1%83%94…")
 * - UTF-8 bytes read as latin1 ("áƒ…" mojibake)
 * Applied on upload and again on read, so already-stored titles are fixed too.
 */
export function decodePossibleUtf8Mojibake(value: string): string {
  if (!value) return value;
  const unescaped = decodePercentEncoding(value);
  if (GEORGIAN_RE.test(unescaped) || !UTF8_MOJIBAKE_RE.test(unescaped)) {
    return unescaped;
  }

  const decoded = Buffer.from(unescaped, 'latin1').toString('utf8');
  return GEORGIAN_RE.test(decoded) ? decoded : unescaped;
}

function decodePercentEncoding(value: string): string {
  if (!PERCENT_ENCODED_RE.test(value)) return value;
  // Older titles were cut at 180 chars while still encoded, possibly mid-sequence:
  // drop up to one broken trailing character (≤ 4 bytes = 12 chars) and retry.
  for (let cut = 0; cut <= 12 && cut < value.length; cut++) {
    try {
      return decodeURIComponent(value.slice(0, value.length - cut));
    } catch {
      // keep trimming
    }
  }
  return value; // a literal "%" that is not an escape sequence
}
