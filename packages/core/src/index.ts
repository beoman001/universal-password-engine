export { createPasswordEngine, evaluatePassword } from './engine';
export { POLICY_PRESETS, isPresetName, mergePolicy, normalizePolicy } from './policies';
export {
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
export {
  createServerPolicyValidator,
  sanitizeEvaluationForLog,
  validatePasswordOnServer,
} from './server';
export type { LogSafeEvaluationSummary, ServerValidationResult } from './server';
export { scoreToLabel, scoreToTitle } from './estimator';

export type {
  EvaluationContext,
  EvaluationFeedback,
  EvaluationResult,
  NormalizedPolicy,
  PassphraseAssessment,
  PasswordEngine,
  PasswordPolicy,
  PolicyMode,
  PolicyPresetName,
  RuleId,
  RuleResult,
  StrengthLabel,
  StrengthScore,
  WeaknessCode,
} from './types';
