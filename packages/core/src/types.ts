export type PolicyPresetName = 'BASIC' | 'STANDARD' | 'ADVANCED' | 'SMART';

export type PolicyMode = 'strict' | 'smart';

/**
 * Ordinal strength rating derived from local pattern & guessability estimation.
 * This is intentionally qualitative and NOT a scientifically exact percentage.
 */
export type StrengthScore = 0 | 1 | 2 | 3 | 4;

export type StrengthLabel = 'very-weak' | 'weak' | 'fair' | 'strong' | 'very-strong';

export type RuleId =
  | 'min_length'
  | 'max_length'
  | 'uppercase'
  | 'lowercase'
  | 'numbers'
  | 'special_chars'
  | 'spaces'
  | 'allowed_characters'
  | 'forbidden_characters'
  | 'common_password'
  | 'repeated_characters'
  | 'sequential_pattern'
  | 'predictable_pattern'
  | 'dictionary_weakness'
  | 'banned_words'
  | 'strength_threshold';

export type WeaknessCode =
  | 'empty'
  | 'too_short'
  | 'too_long'
  | 'space_not_allowed'
  | 'disallowed_character'
  | 'forbidden_character'
  | 'common_password'
  | 'repeated_characters'
  | 'sequential_pattern'
  | 'keyboard_pattern'
  | 'date_pattern'
  | 'dictionary_word'
  | 'predictable_pattern'
  | 'banned_word'
  | 'low_strength_score';

export interface PasswordPolicy {
  /** Base preset name. Defaults to 'STANDARD'. */
  preset?: PolicyPresetName;
  /** Evaluation mode. 'smart' prioritizes length, unpredictability & passphrases. */
  mode?: PolicyMode;
  /** Minimum password length in Unicode code points. */
  minLength?: number;
  /** Maximum password length in Unicode code points. */
  maxLength?: number;
  /** Require at least one uppercase letter (Unicode Lu). */
  requireUppercase?: boolean;
  /** Require at least one lowercase letter (Unicode Ll). */
  requireLowercase?: boolean;
  /** Require at least one digit (Unicode N). */
  requireNumbers?: boolean;
  /** Require at least one special character (punctuation/symbol). */
  requireSpecialChars?: boolean;
  /** Allow space characters (ASCII space or Unicode space separators). */
  allowSpaces?: boolean;
  /**
   * Restrict characters to an allowed character set string or RegExp.
   * When a string is passed, every code point in the password must appear in it.
   * When a RegExp is passed, it is tested per code point.
   */
  allowedCharacters?: string | RegExp | null;
  /**
   * Forbid specific characters using a string of disallowed chars or RegExp.
   * When a string is passed, no code point in the password may appear in it.
   * When a RegExp is passed, it is tested per code point.
   */
  forbiddenCharacters?: string | RegExp | null;
  /** Reject well-known common passwords. */
  checkCommonPasswords?: boolean;
  /** Warn/reject predictable patterns (keyboard walks, dates, reversed words, l33t). */
  checkPredictablePatterns?: boolean;
  /** Detect consecutive repeated characters (e.g., "aaaa"). */
  checkRepeatedCharacters?: boolean;
  /** Maximum allowed consecutive identical characters before flagging. Defaults to 3. */
  maxRepeatedChars?: number;
  /** Detect sequential characters (e.g., "abcd", "1234", "dcba"). */
  checkSequentialPatterns?: boolean;
  /** Minimum length of a sequential run to flag. Defaults to 4. */
  maxSequenceLength?: number;
  /** Detect dictionary-based weaknesses via local zxcvbn estimation. */
  checkDictionaryWeakness?: boolean;
  /** Recognize and reward multi-word passphrases (spaces, hyphens, dots, etc.). */
  passphraseSupport?: boolean;
  /** Minimum number of words for a password to qualify as a passphrase. Defaults to 3. */
  minPassphraseWords?: number;
  /**
   * Minimum qualitative score (0-4) required for acceptance.
   * 0 = very weak, 1 = weak, 2 = fair, 3 = strong, 4 = very strong.
   */
  minScore?: StrengthScore;
  /**
   * Optional list of banned terms (e.g., site name, product name).
   * Matched case-insensitively and never echoed back in results.
   */
  customBannedWords?: readonly string[];
  /** Reject passwords containing any customBannedWords entry. */
  enforceBannedWords?: boolean;
}

export interface NormalizedPolicy {
  readonly preset: PolicyPresetName;
  readonly mode: PolicyMode;
  readonly minLength: number;
  readonly maxLength: number;
  readonly requireUppercase: boolean;
  readonly requireLowercase: boolean;
  readonly requireNumbers: boolean;
  readonly requireSpecialChars: boolean;
  readonly allowSpaces: boolean;
  readonly allowedCharacters: string | RegExp | null;
  readonly forbiddenCharacters: string | RegExp | null;
  readonly checkCommonPasswords: boolean;
  readonly checkPredictablePatterns: boolean;
  readonly checkRepeatedCharacters: boolean;
  readonly maxRepeatedChars: number;
  readonly checkSequentialPatterns: boolean;
  readonly maxSequenceLength: number;
  readonly checkDictionaryWeakness: boolean;
  readonly passphraseSupport: boolean;
  readonly minPassphraseWords: number;
  readonly minScore: StrengthScore;
  readonly customBannedWords: readonly string[];
  readonly enforceBannedWords: boolean;
}

export interface RuleResult {
  readonly id: RuleId;
  readonly label: string;
  readonly passed: boolean;
  readonly required: boolean;
  readonly message: string;
}

export interface PassphraseAssessment {
  readonly isPassphrase: boolean;
  readonly wordCount: number;
  readonly bonusApplied: boolean;
}

export interface EvaluationFeedback {
  readonly warning: string | null;
  readonly suggestions: readonly string[];
}

export interface EvaluationContext {
  /**
   * Optional transient hints (e.g. username, email local part, site name).
   * Passed only to the local estimator for this call and never stored or echoed.
   */
  userInputs?: readonly string[];
}

/**
 * Sanitized evaluation output.
 * PRIVACY CONTRACT: Never contains the raw password or any matched password substring.
 */
export interface EvaluationResult {
  /** True when the password satisfies all required policy rules and the acceptance threshold. */
  readonly valid: boolean;
  /** True when the input is empty (length 0). */
  readonly empty: boolean;
  /** Qualitative ordinal score (0 = very weak .. 4 = very strong). */
  readonly score: StrengthScore;
  /** Qualitative human-readable strength tier. */
  readonly strengthLabel: StrengthLabel;
  /** Display title for the strength tier (e.g., "Strong"). */
  readonly strengthTitle: string;
  /** Visual segment count from 0 (empty) to 5 (very strong). */
  readonly meterLevel: 0 | 1 | 2 | 3 | 4 | 5;
  /** Approximate order-of-magnitude guess resistance (log10 guesses), for advanced display. */
  readonly guessesLog10: number;
  /** Plain-language estimate of offline slow-hash cracking resistance (non-scientific guidance). */
  readonly crackTimeDisplay: string;
  /** Active evaluation mode. */
  readonly mode: PolicyMode;
  /** Active policy preset name. */
  readonly preset: PolicyPresetName;
  /** Password length measured in Unicode code points. */
  readonly length: number;
  /** Whether the password looks like a multi-word passphrase. */
  readonly passphrase: PassphraseAssessment;
  /** Machine-readable weakness codes (never contain raw password fragments). */
  readonly weaknessCodes: readonly WeaknessCode[];
  /** Individual rule outcomes. */
  readonly rules: readonly RuleResult[];
  /** Sanitized, actionable user feedback. */
  readonly feedback: EvaluationFeedback;
  /** Character category presence flags (booleans only). */
  readonly characterClasses: {
    readonly uppercase: boolean;
    readonly lowercase: boolean;
    readonly numbers: boolean;
    readonly special: boolean;
    readonly spaces: boolean;
  };
  /** Explicit privacy guarantee marker. */
  readonly privacy: {
    readonly evaluatedLocally: true;
    readonly transmitted: false;
    readonly stored: false;
  };
}

export interface PasswordEngine {
  /** Returns a frozen copy of the active normalized policy. */
  getPolicy(): NormalizedPolicy;
  /** Evaluates a password transiently in memory and returns a password-free result. */
  evaluate(password: string, context?: EvaluationContext): EvaluationResult;
  /** Returns a new engine instance with merged policy overrides (does not mutate this instance). */
  withPolicy(overrides: PasswordPolicy): PasswordEngine;
}
