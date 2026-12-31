import type { PassphraseAssessment } from './types';

/**
 * Curated offline list of extremely common passwords (supplementing zxcvbn dictionaries).
 * Stored lowercase for deterministic O(1) lookup with zero network dependency.
 */
const COMMON_PASSWORDS: ReadonlySet<string> = new Set([
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '0987654321',
  '111111',
  '11111111',
  '000000',
  '00000000',
  '123123',
  '123321',
  '654321',
  '666666',
  '888888',
  '987654321',
  'password',
  'password1',
  'password12',
  'password123',
  'password1234',
  'password!',
  'p@ssword',
  'p@ssw0rd',
  'passw0rd',
  'qwerty',
  'qwerty123',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1q2w3e4r',
  '1qaz2wsx',
  'letmein',
  'welcome',
  'welcome1',
  'welcome123',
  'admin',
  'admin123',
  'administrator',
  'root',
  'toor',
  'changeme',
  'default',
  'guest',
  'test',
  'testing',
  'monkey',
  'dragon',
  'master',
  'sunshine',
  'princess',
  'football',
  'baseball',
  'basketball',
  'iloveyou',
  'trustno1',
  'starwars',
  'superman',
  'batman',
  'freedom',
  'whatever',
  'shadow',
  'michael',
  'jennifer',
  'charlie',
  'ashley',
  'login',
  'access',
  'secret',
  'security',
  'company',
  'abc123',
  'abcd1234',
  'abcdef',
  'abcdefg',
  'abcdefgh',
  'qwerty1',
  'summer2024',
  'summer2025',
  'summer2026',
  'winter2024',
  'winter2025',
  'winter2026',
  'spring2025',
  'spring2026',
  'autumn2026',
  'pass1234',
  'pass@123',
  'user1234',
]);

const KEYBOARD_ROWS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '!@#$%^&*()',
];

const UPPERCASE_RE = /\p{Lu}/u;
const LOWERCASE_RE = /\p{Ll}/u;
const NUMBER_RE = /\p{N}/u;
const SPACE_RE = /\p{Zs}|[\t\r\n ]/u;
const SPECIAL_RE = /[\p{P}\p{S}]/u;
// eslint-disable-next-line no-control-regex
const CONTROL_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/;

export const MAX_PATTERN_SCAN_LENGTH = 512;

export interface CharacterClassInfo {
  readonly uppercase: boolean;
  readonly lowercase: boolean;
  readonly numbers: boolean;
  readonly special: boolean;
  readonly spaces: boolean;
}

/**
 * Counts Unicode code points without allocating an unbounded array for huge inputs.
 */
export function countCodePoints(input: string): number {
  let count = 0;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff && i + 1 < input.length) {
      const next = input.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        i += 1;
      }
    }
    count += 1;
  }
  return count;
}

/**
 * Returns a bounded array of Unicode code points for safe pattern scanning (DoS guard).
 */
export function splitCodePoints(input: string, maxCount = MAX_PATTERN_SCAN_LENGTH): string[] {
  const result: string[] = [];
  for (const ch of input) {
    result.push(ch);
    if (result.length >= maxCount) break;
  }
  return result;
}

export function containsControlCharacters(input: string): boolean {
  return CONTROL_RE.test(input);
}

export function inspectCharacterClasses(codePoints: readonly string[]): CharacterClassInfo {
  let uppercase = false;
  let lowercase = false;
  let numbers = false;
  let special = false;
  let spaces = false;

  for (const ch of codePoints) {
    if (!uppercase && UPPERCASE_RE.test(ch)) uppercase = true;
    else if (!lowercase && LOWERCASE_RE.test(ch)) lowercase = true;
    else if (!numbers && NUMBER_RE.test(ch)) numbers = true;
    else if (!spaces && SPACE_RE.test(ch)) spaces = true;
    else if (!special && SPECIAL_RE.test(ch)) special = true;

    if (uppercase && lowercase && numbers && special && spaces) {
      break;
    }
  }

  return Object.freeze({ uppercase, lowercase, numbers, special, spaces });
}

export function containsSpaces(codePoints: readonly string[]): boolean {
  for (const ch of codePoints) {
    if (SPACE_RE.test(ch)) return true;
  }
  return false;
}

export function checkAllowedCharacters(
  codePoints: readonly string[],
  matcher: string | RegExp | null
): boolean {
  if (!matcher) return true;
  if (typeof matcher === 'string') {
    const allowedSet = new Set(Array.from(matcher));
    for (const ch of codePoints) {
      if (!allowedSet.has(ch)) return false;
    }
    return true;
  }
  for (const ch of codePoints) {
    if (!matcher.test(ch)) return false;
  }
  return true;
}

export function checkForbiddenCharacters(
  codePoints: readonly string[],
  matcher: string | RegExp | null
): boolean {
  if (!matcher) return false;
  if (typeof matcher === 'string') {
    const forbiddenSet = new Set(Array.from(matcher));
    for (const ch of codePoints) {
      if (forbiddenSet.has(ch)) return true;
    }
    return false;
  }
  for (const ch of codePoints) {
    if (matcher.test(ch)) return true;
  }
  return false;
}

export function isCommonPassword(password: string): boolean {
  if (password.length === 0 || password.length > 128) return false;
  const normalized = password.trim().toLowerCase();
  if (COMMON_PASSWORDS.has(normalized)) return true;
  // Catch trivial trailing or leading digits/symbols on exact common base words (e.g. "password12345!", "123456password")
  const strippedTrail = normalized.replace(/[0-9!@#$%^&*()_+\-=.,?]+$/u, '');
  if (strippedTrail.length >= 6 && strippedTrail.length < normalized.length && COMMON_PASSWORDS.has(strippedTrail)) {
    if (normalized.length - strippedTrail.length <= 6) return true;
  }
  const strippedLead = normalized.replace(/^[0-9!@#$%^&*()_+\-=.,?]+/u, '');
  if (strippedLead.length >= 6 && strippedLead.length < normalized.length && COMMON_PASSWORDS.has(strippedLead)) {
    if (normalized.length - strippedLead.length <= 6) return true;
  }
  return false;
}

/**
 * Returns true if any character repeats consecutively at least `threshold` times.
 * Never returns the repeated character itself.
 */
export function hasRepeatedCharacters(codePoints: readonly string[], threshold: number): boolean {
  if (threshold < 2 || codePoints.length < threshold) return false;
  let run = 1;
  for (let i = 1; i < codePoints.length; i += 1) {
    if (codePoints[i] === codePoints[i - 1]) {
      run += 1;
      if (run >= threshold) return true;
    } else {
      run = 1;
    }
  }
  return false;
}

/**
 * Returns true if there is an ascending/descending Unicode code-point sequence
 * (e.g. "abcd", "1234", "dcba", "9876") or a keyboard row walk of length >= `minRun`.
 * Never returns the matched sequence substring.
 */
export function hasSequentialPattern(codePoints: readonly string[], minRun: number): boolean {
  if (minRun < 3 || codePoints.length < minRun) return false;

  // Code-point ascending / descending check (case-folded for Latin letters)
  let ascRun = 1;
  let descRun = 1;

  for (let i = 1; i < codePoints.length; i += 1) {
    const prevCh = codePoints[i - 1];
    const currCh = codePoints[i];
    if (!prevCh || !currCh) continue;

    const prev = prevCh.toLowerCase().codePointAt(0);
    const curr = currCh.toLowerCase().codePointAt(0);
    if (prev === undefined || curr === undefined) continue;

    if (curr - prev === 1 && isSequenceEligible(prev) && isSequenceEligible(curr)) {
      ascRun += 1;
      descRun = 1;
    } else if (prev - curr === 1 && isSequenceEligible(prev) && isSequenceEligible(curr)) {
      descRun += 1;
      ascRun = 1;
    } else {
      ascRun = 1;
      descRun = 1;
    }

    if (ascRun >= minRun || descRun >= minRun) {
      return true;
    }
  }

  return hasKeyboardWalk(codePoints, minRun);
}

function isSequenceEligible(cp: number): boolean {
  const isDigit = cp >= 0x30 && cp <= 0x39;
  const isLowerAlpha = cp >= 0x61 && cp <= 0x7a;
  return isDigit || isLowerAlpha;
}

export function hasKeyboardWalk(codePoints: readonly string[], minRun: number): boolean {
  if (minRun < 3 || codePoints.length < minRun) return false;
  const folded = codePoints.map((c) => c.toLowerCase()).join('');

  for (const row of KEYBOARD_ROWS) {
    const reversed = row.split('').reverse().join('');
    for (let i = 0; i <= row.length - minRun; i += 1) {
      const forwardSlice = row.slice(i, i + minRun);
      const reverseSlice = reversed.slice(i, i + minRun);
      if (folded.includes(forwardSlice) || folded.includes(reverseSlice)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Checks whether the password contains any custom banned term (case-insensitive).
 * Never returns or echoes the matched term.
 */
export function containsBannedWord(password: string, bannedWords: readonly string[]): boolean {
  if (bannedWords.length === 0 || password.length === 0) return false;
  const folded = password.toLowerCase();
  for (const word of bannedWords) {
    if (word.length >= 2 && folded.includes(word)) {
      return true;
    }
  }
  return false;
}

/**
 * Assesses whether the input resembles a multi-word passphrase.
 * Supports spaces, hyphens, underscores, periods, slashes, and tildes as word separators.
 */
export function assessPassphrase(
  password: string,
  minWords: number,
  enabled: boolean
): PassphraseAssessment {
  if (!enabled || password.length === 0) {
    return Object.freeze({ isPassphrase: false, wordCount: 0, bonusApplied: false });
  }

  const rawTokens = password
    .trim()
    .split(/[\s\-_./~|:;]+/u)
    .filter((token) => Array.from(token).length >= 2);

  const uniqueWords = new Set(rawTokens.map((t) => t.toLowerCase()));
  const wordCount = uniqueWords.size;
  const isPassphrase = wordCount >= minWords && Array.from(password).length >= minWords * 3;

  return Object.freeze({
    isPassphrase,
    wordCount,
    bonusApplied: false,
  });
}
