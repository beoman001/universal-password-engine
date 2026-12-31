import type { NormalizedPolicy, PasswordPolicy, PolicyPresetName, StrengthScore } from './types';

const DEFAULT_BASE: Omit<NormalizedPolicy, 'preset'> = {
  mode: 'strict',
  minLength: 10,
  maxLength: 128,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: false,
  allowSpaces: true,
  allowedCharacters: null,
  forbiddenCharacters: null,
  checkCommonPasswords: true,
  checkPredictablePatterns: true,
  checkRepeatedCharacters: true,
  maxRepeatedChars: 3,
  checkSequentialPatterns: true,
  maxSequenceLength: 4,
  checkDictionaryWeakness: true,
  passphraseSupport: true,
  minPassphraseWords: 3,
  minScore: 2,
  customBannedWords: Object.freeze([]),
  enforceBannedWords: true,
};

export const POLICY_PRESETS: Readonly<Record<PolicyPresetName, NormalizedPolicy>> = Object.freeze({
  BASIC: Object.freeze({
    ...DEFAULT_BASE,
    preset: 'BASIC',
    mode: 'strict',
    minLength: 8,
    maxLength: 128,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false,
    allowSpaces: true,
    checkCommonPasswords: true,
    checkPredictablePatterns: false,
    checkRepeatedCharacters: true,
    maxRepeatedChars: 4,
    checkSequentialPatterns: true,
    maxSequenceLength: 4,
    checkDictionaryWeakness: true,
    passphraseSupport: true,
    minPassphraseWords: 3,
    minScore: 2,
  }),
  STANDARD: Object.freeze({
    ...DEFAULT_BASE,
    preset: 'STANDARD',
    mode: 'strict',
    minLength: 10,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: false,
    allowSpaces: true,
    checkCommonPasswords: true,
    checkPredictablePatterns: true,
    checkRepeatedCharacters: true,
    maxRepeatedChars: 3,
    checkSequentialPatterns: true,
    maxSequenceLength: 4,
    checkDictionaryWeakness: true,
    passphraseSupport: true,
    minPassphraseWords: 3,
    minScore: 2,
  }),
  ADVANCED: Object.freeze({
    ...DEFAULT_BASE,
    preset: 'ADVANCED',
    mode: 'strict',
    minLength: 14,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    allowSpaces: true,
    checkCommonPasswords: true,
    checkPredictablePatterns: true,
    checkRepeatedCharacters: true,
    maxRepeatedChars: 3,
    checkSequentialPatterns: true,
    maxSequenceLength: 4,
    checkDictionaryWeakness: true,
    passphraseSupport: true,
    minPassphraseWords: 4,
    minScore: 3,
  }),
  SMART: Object.freeze({
    ...DEFAULT_BASE,
    preset: 'SMART',
    mode: 'smart',
    minLength: 12,
    maxLength: 128,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false,
    allowSpaces: true,
    checkCommonPasswords: true,
    checkPredictablePatterns: true,
    checkRepeatedCharacters: true,
    maxRepeatedChars: 3,
    checkSequentialPatterns: true,
    maxSequenceLength: 4,
    checkDictionaryWeakness: true,
    passphraseSupport: true,
    minPassphraseWords: 3,
    minScore: 3,
  }),
});

const MAX_ALLOWED_REGEX_SOURCE = 256;

function clampInt(value: number | undefined, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  const rounded = Math.floor(value);
  if (rounded < min) return min;
  if (rounded > max) return max;
  return rounded;
}

function clampScore(value: number | undefined, fallback: StrengthScore): StrengthScore {
  const clamped = clampInt(value, fallback, 0, 4);
  return clamped as StrengthScore;
}

function normalizeCharMatcher(matcher: string | RegExp | undefined | null): string | RegExp | null {
  if (matcher === undefined || matcher === null) {
    return null;
  }
  if (typeof matcher === 'string') {
    return matcher.length > 0 ? matcher : null;
  }
  if (matcher instanceof RegExp) {
    if (matcher.source.length > MAX_ALLOWED_REGEX_SOURCE) {
      throw new RangeError(
        `Character matcher RegExp exceeds maximum allowed length of ${MAX_ALLOWED_REGEX_SOURCE} characters.`
      );
    }
    // Strip global/sticky flags so per-code-point tests remain stateless and deterministic.
    const safeFlags = matcher.flags.replace(/[gy]/g, '');
    return new RegExp(matcher.source, safeFlags);
  }
  return null;
}

function normalizeBannedWords(words: readonly string[] | undefined, fallback: readonly string[]): readonly string[] {
  if (!Array.isArray(words)) {
    return Object.freeze([...fallback]);
  }
  const unique = new Set<string>();
  for (const item of words) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim().toLowerCase();
    if (trimmed.length >= 2) {
      unique.add(trimmed);
    }
  }
  return Object.freeze(Array.from(unique));
}

export function isPresetName(value: unknown): value is PolicyPresetName {
  return value === 'BASIC' || value === 'STANDARD' || value === 'ADVANCED' || value === 'SMART';
}

/**
 * Resolves and freezes a normalized password policy from a preset or custom config.
 * Invalid numeric bounds are safely clamped rather than disabling checks silently.
 */
export function normalizePolicy(input?: PasswordPolicy | PolicyPresetName): NormalizedPolicy {
  const config: PasswordPolicy =
    typeof input === 'string' ? { preset: input } : input ? { ...input } : {};

  const preset: PolicyPresetName = isPresetName(config.preset) ? config.preset : 'STANDARD';
  const base = POLICY_PRESETS[preset];

  const minLength = clampInt(config.minLength, base.minLength, 1, 256);
  const rawMax = clampInt(config.maxLength, base.maxLength, 1, 1024);
  const maxLength = rawMax < minLength ? minLength : rawMax;

  const mode = config.mode === 'smart' || config.mode === 'strict' ? config.mode : base.mode;

  const allowedCharacters =
    config.allowedCharacters !== undefined
      ? normalizeCharMatcher(config.allowedCharacters)
      : base.allowedCharacters;
  const forbiddenCharacters =
    config.forbiddenCharacters !== undefined
      ? normalizeCharMatcher(config.forbiddenCharacters)
      : base.forbiddenCharacters;

  const policy: NormalizedPolicy = {
    preset,
    mode,
    minLength,
    maxLength,
    requireUppercase:
      typeof config.requireUppercase === 'boolean' ? config.requireUppercase : base.requireUppercase,
    requireLowercase:
      typeof config.requireLowercase === 'boolean' ? config.requireLowercase : base.requireLowercase,
    requireNumbers:
      typeof config.requireNumbers === 'boolean' ? config.requireNumbers : base.requireNumbers,
    requireSpecialChars:
      typeof config.requireSpecialChars === 'boolean'
        ? config.requireSpecialChars
        : base.requireSpecialChars,
    allowSpaces: typeof config.allowSpaces === 'boolean' ? config.allowSpaces : base.allowSpaces,
    allowedCharacters,
    forbiddenCharacters,
    checkCommonPasswords:
      typeof config.checkCommonPasswords === 'boolean'
        ? config.checkCommonPasswords
        : base.checkCommonPasswords,
    checkPredictablePatterns:
      typeof config.checkPredictablePatterns === 'boolean'
        ? config.checkPredictablePatterns
        : base.checkPredictablePatterns,
    checkRepeatedCharacters:
      typeof config.checkRepeatedCharacters === 'boolean'
        ? config.checkRepeatedCharacters
        : base.checkRepeatedCharacters,
    maxRepeatedChars: clampInt(config.maxRepeatedChars, base.maxRepeatedChars, 2, 16),
    checkSequentialPatterns:
      typeof config.checkSequentialPatterns === 'boolean'
        ? config.checkSequentialPatterns
        : base.checkSequentialPatterns,
    maxSequenceLength: clampInt(config.maxSequenceLength, base.maxSequenceLength, 3, 12),
    checkDictionaryWeakness:
      typeof config.checkDictionaryWeakness === 'boolean'
        ? config.checkDictionaryWeakness
        : base.checkDictionaryWeakness,
    passphraseSupport:
      typeof config.passphraseSupport === 'boolean'
        ? config.passphraseSupport
        : base.passphraseSupport,
    minPassphraseWords: clampInt(config.minPassphraseWords, base.minPassphraseWords, 2, 10),
    minScore: clampScore(config.minScore, base.minScore),
    customBannedWords: normalizeBannedWords(config.customBannedWords, base.customBannedWords),
    enforceBannedWords:
      typeof config.enforceBannedWords === 'boolean'
        ? config.enforceBannedWords
        : base.enforceBannedWords,
  };

  return Object.freeze(policy);
}

/**
 * Merges overrides onto an existing normalized policy and returns a new frozen policy.
 */
export function mergePolicy(base: NormalizedPolicy, overrides: PasswordPolicy): NormalizedPolicy {
  const nextPreset = isPresetName(overrides.preset) ? overrides.preset : base.preset;
  if (overrides.preset && overrides.preset !== base.preset) {
    // Switching preset starts cleanly from that preset unless explicit overrides are also provided.
    return normalizePolicy({ ...overrides, preset: nextPreset });
  }
  return normalizePolicy({
    preset: nextPreset,
    mode: overrides.mode ?? base.mode,
    minLength: overrides.minLength ?? base.minLength,
    maxLength: overrides.maxLength ?? base.maxLength,
    requireUppercase: overrides.requireUppercase ?? base.requireUppercase,
    requireLowercase: overrides.requireLowercase ?? base.requireLowercase,
    requireNumbers: overrides.requireNumbers ?? base.requireNumbers,
    requireSpecialChars: overrides.requireSpecialChars ?? base.requireSpecialChars,
    allowSpaces: overrides.allowSpaces ?? base.allowSpaces,
    allowedCharacters:
      overrides.allowedCharacters !== undefined
        ? overrides.allowedCharacters
        : base.allowedCharacters ?? undefined,
    forbiddenCharacters:
      overrides.forbiddenCharacters !== undefined
        ? overrides.forbiddenCharacters
        : base.forbiddenCharacters ?? undefined,
    checkCommonPasswords: overrides.checkCommonPasswords ?? base.checkCommonPasswords,
    checkPredictablePatterns: overrides.checkPredictablePatterns ?? base.checkPredictablePatterns,
    checkRepeatedCharacters: overrides.checkRepeatedCharacters ?? base.checkRepeatedCharacters,
    maxRepeatedChars: overrides.maxRepeatedChars ?? base.maxRepeatedChars,
    checkSequentialPatterns: overrides.checkSequentialPatterns ?? base.checkSequentialPatterns,
    maxSequenceLength: overrides.maxSequenceLength ?? base.maxSequenceLength,
    checkDictionaryWeakness: overrides.checkDictionaryWeakness ?? base.checkDictionaryWeakness,
    passphraseSupport: overrides.passphraseSupport ?? base.passphraseSupport,
    minPassphraseWords: overrides.minPassphraseWords ?? base.minPassphraseWords,
    minScore: overrides.minScore ?? base.minScore,
    customBannedWords: overrides.customBannedWords ?? base.customBannedWords,
    enforceBannedWords: overrides.enforceBannedWords ?? base.enforceBannedWords,
  });
}
