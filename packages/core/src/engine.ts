import {
  assessPassphrase,
  checkAllowedCharacters,
  checkForbiddenCharacters,
  containsBannedWord,
  containsControlCharacters,
  containsSpaces,
  countCodePoints,
  hasKeyboardWalk,
  hasRepeatedCharacters,
  hasSequentialPattern,
  inspectCharacterClasses,
  isCommonPassword,
  MAX_PATTERN_SCAN_LENGTH,
  splitCodePoints,
} from './detectors';
import { runLocalEstimator, scoreToLabel, scoreToTitle } from './estimator';
import { mergePolicy, normalizePolicy } from './policies';
import type {
  EvaluationContext,
  EvaluationResult,
  NormalizedPolicy,
  PasswordEngine,
  PasswordPolicy,
  PolicyPresetName,
  RuleResult,
  StrengthScore,
  WeaknessCode,
} from './types';

function makeEmptyResult(policy: NormalizedPolicy): EvaluationResult {
  const rules: RuleResult[] = buildBaselineRules(policy, 0, {
    uppercase: false,
    lowercase: false,
    numbers: false,
    special: false,
    spaces: false,
  });

  return Object.freeze({
    valid: false,
    empty: true,
    score: 0,
    strengthLabel: 'very-weak',
    strengthTitle: 'Very weak',
    meterLevel: 0,
    guessesLog10: 0,
    crackTimeDisplay: '—',
    mode: policy.mode,
    preset: policy.preset,
    length: 0,
    passphrase: Object.freeze({ isPassphrase: false, wordCount: 0, bonusApplied: false }),
    weaknessCodes: Object.freeze(['empty'] as WeaknessCode[]),
    rules: Object.freeze(rules),
    feedback: Object.freeze({
      warning: null,
      suggestions: Object.freeze([
        policy.mode === 'smart'
          ? `Use at least ${policy.minLength} characters or a unique multi-word passphrase.`
          : `Enter at least ${policy.minLength} characters to check password quality.`,
      ]),
    }),
    characterClasses: Object.freeze({
      uppercase: false,
      lowercase: false,
      numbers: false,
      special: false,
      spaces: false,
    }),
    privacy: Object.freeze({
      evaluatedLocally: true as const,
      transmitted: false as const,
      stored: false as const,
    }),
  });
}

function buildBaselineRules(
  policy: NormalizedPolicy,
  length: number,
  classes: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    special: boolean;
    spaces: boolean;
  }
): RuleResult[] {
  const isSmart = policy.mode === 'smart';
  const rules: RuleResult[] = [
    {
      id: 'min_length',
      label: `At least ${policy.minLength} characters`,
      passed: length >= policy.minLength,
      required: true,
      message: `Use at least ${policy.minLength} characters (${length}/${policy.minLength}).`,
    },
    {
      id: 'max_length',
      label: `At most ${policy.maxLength} characters`,
      passed: length > 0 && length <= policy.maxLength,
      required: true,
      message:
        length > policy.maxLength
          ? `Keep the password within ${policy.maxLength} characters.`
          : `Maximum ${policy.maxLength} characters allowed.`,
    },
  ];

  if (!isSmart && policy.requireUppercase) {
    rules.push({
      id: 'uppercase',
      label: 'Contains an uppercase letter',
      passed: classes.uppercase,
      required: true,
      message: 'Add at least one uppercase letter.',
    });
  }
  if (!isSmart && policy.requireLowercase) {
    rules.push({
      id: 'lowercase',
      label: 'Contains a lowercase letter',
      passed: classes.lowercase,
      required: true,
      message: 'Add at least one lowercase letter.',
    });
  }
  if (!isSmart && policy.requireNumbers) {
    rules.push({
      id: 'numbers',
      label: 'Contains a number',
      passed: classes.numbers,
      required: true,
      message: 'Add at least one digit (0–9).',
    });
  }
  if (!isSmart && policy.requireSpecialChars) {
    rules.push({
      id: 'special_chars',
      label: 'Contains a special character',
      passed: classes.special,
      required: true,
      message: 'Add at least one symbol or punctuation character.',
    });
  }
  if (!policy.allowSpaces) {
    rules.push({
      id: 'spaces',
      label: 'No spaces',
      passed: !classes.spaces,
      required: true,
      message: 'Spaces are not allowed by this policy.',
    });
  }
  if (policy.checkCommonPasswords) {
    rules.push({
      id: 'common_password',
      label: 'Not a common password',
      passed: false,
      required: true,
      message: 'Avoid commonly used or widely breached passwords.',
    });
  }
  rules.push({
    id: 'strength_threshold',
    label: `Meets ${scoreToTitle(policy.minScore).toLowerCase()} strength threshold`,
    passed: false,
    required: true,
    message: `Aim for a "${scoreToTitle(policy.minScore)}" or stronger password.`,
  });

  return rules;
}

function evaluateWithNormalizedPolicy(
  password: string,
  policy: NormalizedPolicy,
  context?: EvaluationContext
): EvaluationResult {
  if (typeof password !== 'string' || password.length === 0) {
    return makeEmptyResult(policy);
  }

  const length = countCodePoints(password);
  const scanSource = length > MAX_PATTERN_SCAN_LENGTH ? splitCodePoints(password, MAX_PATTERN_SCAN_LENGTH).join('') : password;
  const codePoints = splitCodePoints(scanSource, MAX_PATTERN_SCAN_LENGTH);
  const classes = inspectCharacterClasses(codePoints);
  const hasSpaces = containsSpaces(codePoints) || (length > MAX_PATTERN_SCAN_LENGTH && /\p{Zs}|[\t\r\n ]/u.test(password));
  const hasControlChars = containsControlCharacters(password);
  const isSmart = policy.mode === 'smart';

  // Run local deterministic detectors & zxcvbn estimation on bounded scan slice (DoS protection)
  const estimate = runLocalEstimator(scanSource, context?.userInputs);
  const commonFromList = policy.checkCommonPasswords && isCommonPassword(scanSource);
  const commonDetected = commonFromList || (policy.checkCommonPasswords && estimate.hasTopCommonMatch);
  const repeatedDetected =
    policy.checkRepeatedCharacters && hasRepeatedCharacters(codePoints, policy.maxRepeatedChars);
  const sequentialDetected =
    policy.checkSequentialPatterns && hasSequentialPattern(codePoints, policy.maxSequenceLength);
  const keyboardWalkDetected =
    (policy.checkSequentialPatterns || policy.checkPredictablePatterns) &&
    hasKeyboardWalk(codePoints, policy.maxSequenceLength);
  const bannedDetected =
    policy.enforceBannedWords && containsBannedWord(password, policy.customBannedWords);
  const allowedOk =
    policy.allowedCharacters === null
      ? true
      : checkAllowedCharacters(
          length > MAX_PATTERN_SCAN_LENGTH ? Array.from(password) : codePoints,
          policy.allowedCharacters
        );
  const forbiddenDetected =
    policy.forbiddenCharacters === null
      ? false
      : checkForbiddenCharacters(
          length > MAX_PATTERN_SCAN_LENGTH ? Array.from(password) : codePoints,
          policy.forbiddenCharacters
        );
  const basePassphrase = assessPassphrase(
    scanSource,
    policy.minPassphraseWords,
    policy.passphraseSupport
  );

  // In smart mode, avoid penalizing natural passphrases merely for missing uppercase/symbols.
  let effectiveScore: StrengthScore = estimate.score;
  let passphraseBonusApplied = false;
  if (
    basePassphrase.isPassphrase &&
    policy.passphraseSupport &&
    !commonDetected &&
    !bannedDetected &&
    !repeatedDetected &&
    !sequentialDetected &&
    length >= 16 &&
    estimate.score >= 2 &&
    estimate.score < 4 &&
    estimate.guessesLog10 >= 9
  ) {
    effectiveScore = (Math.min(4, estimate.score + 1) as StrengthScore);
    passphraseBonusApplied = true;
  }

  const weaknessSet = new Set<WeaknessCode>(estimate.detectedWeaknesses);
  if (length < policy.minLength) weaknessSet.add('too_short');
  if (length > policy.maxLength) weaknessSet.add('too_long');
  if (hasControlChars) weaknessSet.add('forbidden_character');
  if (!policy.allowSpaces && hasSpaces) weaknessSet.add('space_not_allowed');
  if (!allowedOk) weaknessSet.add('disallowed_character');
  if (forbiddenDetected) weaknessSet.add('forbidden_character');
  if (commonDetected) weaknessSet.add('common_password');
  if (repeatedDetected) weaknessSet.add('repeated_characters');
  if (sequentialDetected) weaknessSet.add('sequential_pattern');
  if (keyboardWalkDetected) {
    weaknessSet.add('keyboard_pattern');
    weaknessSet.add('predictable_pattern');
  }
  if (bannedDetected) weaknessSet.add('banned_word');
  if (effectiveScore < policy.minScore) weaknessSet.add('low_strength_score');

  const rules: RuleResult[] = [];

  rules.push(
    Object.freeze({
      id: 'min_length',
      label: `At least ${policy.minLength} characters`,
      passed: length >= policy.minLength,
      required: true,
      message:
        length >= policy.minLength
          ? `Length requirement met (${length} characters).`
          : `Use at least ${policy.minLength} characters (${length}/${policy.minLength}).`,
    })
  );

  rules.push(
    Object.freeze({
      id: 'max_length',
      label: `At most ${policy.maxLength} characters`,
      passed: length <= policy.maxLength,
      required: true,
      message:
        length <= policy.maxLength
          ? `Within maximum length of ${policy.maxLength} characters.`
          : `Password exceeds the maximum of ${policy.maxLength} characters.`,
    })
  );

  // In strict mode, enforce configured character class requirements.
  // In smart mode, do not force arbitrary character categories.
  if (!isSmart && policy.requireUppercase) {
    rules.push(
      Object.freeze({
        id: 'uppercase',
        label: 'Contains an uppercase letter',
        passed: classes.uppercase,
        required: true,
        message: classes.uppercase ? 'Uppercase letter included.' : 'Add at least one uppercase letter.',
      })
    );
  }
  if (!isSmart && policy.requireLowercase) {
    rules.push(
      Object.freeze({
        id: 'lowercase',
        label: 'Contains a lowercase letter',
        passed: classes.lowercase,
        required: true,
        message: classes.lowercase ? 'Lowercase letter included.' : 'Add at least one lowercase letter.',
      })
    );
  }
  if (!isSmart && policy.requireNumbers) {
    rules.push(
      Object.freeze({
        id: 'numbers',
        label: 'Contains a number',
        passed: classes.numbers,
        required: true,
        message: classes.numbers ? 'Number included.' : 'Add at least one digit (0–9).',
      })
    );
  }
  if (!isSmart && policy.requireSpecialChars) {
    rules.push(
      Object.freeze({
        id: 'special_chars',
        label: 'Contains a special character',
        passed: classes.special,
        required: true,
        message: classes.special
          ? 'Special character included.'
          : 'Add at least one symbol or punctuation character.',
      })
    );
  }

  if (!policy.allowSpaces) {
    rules.push(
      Object.freeze({
        id: 'spaces',
        label: 'No spaces',
        passed: !hasSpaces,
        required: true,
        message: !hasSpaces ? 'No spaces used.' : 'Remove space characters to meet this policy.',
      })
    );
  }

  if (policy.allowedCharacters) {
    rules.push(
      Object.freeze({
        id: 'allowed_characters',
        label: 'Uses only allowed characters',
        passed: allowedOk,
        required: true,
        message: allowedOk
          ? 'All characters are permitted.'
          : 'Contains one or more characters outside the allowed set.',
      })
    );
  }

  if (policy.forbiddenCharacters || hasControlChars) {
    const failed = forbiddenDetected || hasControlChars;
    rules.push(
      Object.freeze({
        id: 'forbidden_characters',
        label: 'No forbidden or control characters',
        passed: !failed,
        required: true,
        message: !failed
          ? 'No forbidden or control characters found.'
          : hasControlChars
            ? 'Remove non-printable control characters.'
            : 'Contains one or more forbidden characters.',
      })
    );
  }

  if (policy.checkCommonPasswords) {
    rules.push(
      Object.freeze({
        id: 'common_password',
        label: 'Not a common password',
        passed: !commonDetected,
        required: true,
        message: !commonDetected
          ? 'Not found in the local common-password list.'
          : 'This matches a widely used common password. Choose something unique.',
      })
    );
  }

  if (policy.checkRepeatedCharacters) {
    rules.push(
      Object.freeze({
        id: 'repeated_characters',
        label: `No ${policy.maxRepeatedChars}+ repeated characters in a row`,
        passed: !repeatedDetected,
        required: isSmart ? false : true,
        message: !repeatedDetected
          ? 'No excessive character repetition.'
          : `Avoid repeating the same character ${policy.maxRepeatedChars} or more times consecutively.`,
      })
    );
  }

  if (policy.checkSequentialPatterns) {
    rules.push(
      Object.freeze({
        id: 'sequential_pattern',
        label: 'No predictable sequences or keyboard walks',
        passed: !sequentialDetected,
        required: isSmart ? false : true,
        message: !sequentialDetected
          ? 'No obvious sequences detected.'
          : 'Avoid alphabetical, numeric, or keyboard-row sequences.',
      })
    );
  }

  if (policy.checkPredictablePatterns) {
    const predictableOk = !estimate.hasSpatialMatch && !estimate.hasDateMatch;
    rules.push(
      Object.freeze({
        id: 'predictable_pattern',
        label: 'No predictable date or keyboard patterns',
        passed: predictableOk,
        required: false,
        message: predictableOk
          ? 'No obvious date or spatial patterns detected.'
          : 'Avoid dates and predictable keyboard patterns.',
      })
    );
  }

  if (policy.checkDictionaryWeakness) {
    const dictionaryWarning = weaknessSet.has('dictionary_word');
    rules.push(
      Object.freeze({
        id: 'dictionary_weakness',
        label: 'Not a single predictable dictionary word',
        passed: !dictionaryWarning,
        required: false,
        message: !dictionaryWarning
          ? 'Not dominated by a single dictionary word.'
          : 'Combine multiple unrelated words or add unpredictable elements.',
      })
    );
  }

  if (policy.customBannedWords.length > 0) {
    rules.push(
      Object.freeze({
        id: 'banned_words',
        label: 'Does not contain restricted terms',
        passed: !bannedDetected,
        required: policy.enforceBannedWords,
        message: !bannedDetected
          ? 'No restricted terms detected.'
          : 'Avoid restricted site or policy terms in your password.',
      })
    );
  }

  const thresholdMet = effectiveScore >= policy.minScore;
  rules.push(
    Object.freeze({
      id: 'strength_threshold',
      label: `Meets ${scoreToTitle(policy.minScore).toLowerCase()} strength threshold`,
      passed: thresholdMet,
      required: true,
      message: thresholdMet
        ? `Meets the required "${scoreToTitle(policy.minScore)}" quality level.`
        : `Password quality is "${scoreToTitle(effectiveScore)}". Aim for "${scoreToTitle(policy.minScore)}" or higher.`,
    })
  );

  const valid = rules.every((rule) => !rule.required || rule.passed);

  // Compose sanitized, helpful, non-echoing feedback.
  const suggestionSet = new Set<string>();
  let warning: string | null = estimate.warning;

  if (hasControlChars) {
    warning = warning ?? 'Contains unsupported control characters.';
    suggestionSet.add('Remove non-printable control characters before saving.');
  } else if (commonDetected) {
    warning = 'This is a very common password that attackers try first.';
    suggestionSet.add('Use a longer, unique phrase made of unrelated words.');
  } else if (bannedDetected) {
    warning = 'This password contains a restricted term defined by the policy.';
    suggestionSet.add('Replace restricted words with unrelated words or random characters.');
  } else if (repeatedDetected) {
    warning = warning ?? 'Repeated characters make passwords easier to guess.';
    suggestionSet.add('Replace repeated runs with varied words or characters.');
  } else if (sequentialDetected) {
    warning = warning ?? 'Sequential or keyboard patterns are easy to guess.';
    suggestionSet.add('Avoid straight keyboard rows, ascending numbers, or ABC sequences.');
  }

  if (length < policy.minLength) {
    suggestionSet.add(`Add at least ${policy.minLength - length} more character${policy.minLength - length === 1 ? '' : 's'}.`);
  }

  if (isSmart && !basePassphrase.isPassphrase && effectiveScore < policy.minScore) {
    suggestionSet.add('Consider a memorable 3–4 word passphrase instead of memorizing complex symbols.');
  }

  if (basePassphrase.isPassphrase && !thresholdMet) {
    suggestionSet.add('Add one more uncommon word to strengthen this passphrase.');
  }

  for (const s of estimate.suggestions) {
    suggestionSet.add(s);
  }

  if (valid && effectiveScore >= 3 && suggestionSet.size === 0) {
    suggestionSet.add('Great choice — keep it unique to this website and store it in a password manager.');
  }

  const meterLevel = (Math.min(5, effectiveScore + 1)) as 1 | 2 | 3 | 4 | 5;

  return Object.freeze({
    valid,
    empty: false,
    score: effectiveScore,
    strengthLabel: scoreToLabel(effectiveScore),
    strengthTitle: scoreToTitle(effectiveScore),
    meterLevel,
    guessesLog10: estimate.guessesLog10,
    crackTimeDisplay: estimate.crackTimeDisplay,
    mode: policy.mode,
    preset: policy.preset,
    length,
    passphrase: Object.freeze({
      isPassphrase: basePassphrase.isPassphrase,
      wordCount: basePassphrase.wordCount,
      bonusApplied: passphraseBonusApplied,
    }),
    weaknessCodes: Object.freeze(Array.from(weaknessSet)),
    rules: Object.freeze(rules),
    feedback: Object.freeze({
      warning,
      suggestions: Object.freeze(Array.from(suggestionSet).slice(0, 4)),
    }),
    characterClasses: classes,
    privacy: Object.freeze({
      evaluatedLocally: true as const,
      transmitted: false as const,
      stored: false as const,
    }),
  });
}

function createEngineFromNormalized(frozenPolicy: NormalizedPolicy): PasswordEngine {
  const engine: PasswordEngine = {
    getPolicy(): NormalizedPolicy {
      return frozenPolicy;
    },
    evaluate(password: string, context?: EvaluationContext): EvaluationResult {
      return evaluateWithNormalizedPolicy(password, frozenPolicy, context);
    },
    withPolicy(overrides: PasswordPolicy): PasswordEngine {
      return createEngineFromNormalized(mergePolicy(frozenPolicy, overrides));
    },
  };

  return Object.freeze(engine);
}

/**
 * Creates a reusable, immutable password evaluation engine instance.
 * No password is ever stored on the instance or in module-level state.
 */
export function createPasswordEngine(policyInput?: PasswordPolicy | PolicyPresetName): PasswordEngine {
  return createEngineFromNormalized(normalizePolicy(policyInput));
}

/**
 * Convenience stateless evaluation helper using the shared core engine.
 */
export function evaluatePassword(
  password: string,
  policyInput?: PasswordPolicy | PolicyPresetName,
  context?: EvaluationContext
): EvaluationResult {
  const policy = normalizePolicy(policyInput);
  return evaluateWithNormalizedPolicy(password, policy, context);
}
