import { createPasswordEngine } from './engine';
import type {
  EvaluationContext,
  EvaluationResult,
  PasswordPolicy,
  PolicyPresetName,
  StrengthLabel,
  StrengthScore,
  WeaknessCode,
} from './types';

export interface ServerValidationResult {
  /** True only when the integrating website's backend should accept the password for hashing. */
  readonly accepted: boolean;
  /** Suggested HTTP status code (200 accepted, 422 rejected by policy). */
  readonly status: 200 | 422;
  /** Non-sensitive rejection reason codes (safe to return in API responses or structured logs). */
  readonly reasonCodes: readonly WeaknessCode[];
  /** Non-sensitive human-readable error message when rejected, null when accepted. */
  readonly errorMessage: string | null;
  /** Complete sanitized EvaluationResult (never contains raw password or matched tokens). */
  readonly evaluation: EvaluationResult;
}

export interface LogSafeEvaluationSummary {
  readonly accepted: boolean;
  readonly score: StrengthScore;
  readonly strengthLabel: StrengthLabel;
  readonly preset: PolicyPresetName;
  readonly mode: 'strict' | 'smart';
  readonly length: number;
  readonly weaknessCodes: readonly WeaknessCode[];
  readonly evaluatedLocally: true;
}

/**
 * Validates a password on the integrating website's OWN backend before hashing
 * (e.g., with Argon2id, scrypt, or bcrypt).
 *
 * PRIVACY & ARCHITECTURE NOTE:
 * Universal Password Engine does NOT host an API or receive passwords on behalf
 * of websites. Run this pure function strictly inside your own trusted server
 * process, then immediately discard the plaintext password after hashing.
 */
export function validatePasswordOnServer(
  password: string,
  policyInput?: PasswordPolicy | PolicyPresetName,
  context?: EvaluationContext
): ServerValidationResult {
  const engine = createPasswordEngine(policyInput);
  const evaluation = engine.evaluate(password, context);

  const failingRules = evaluation.rules.filter((r) => r.required && !r.passed);
  const reasonCodes = evaluation.weaknessCodes;
  const errorMessage = evaluation.valid
    ? null
    : (failingRules[0]?.message ?? 'Password does not meet the required policy.');

  return Object.freeze({
    accepted: evaluation.valid,
    status: evaluation.valid ? 200 : 422,
    reasonCodes,
    errorMessage,
    evaluation,
  });
}

/**
 * Creates a reusable backend validator bound to a frozen policy.
 */
export function createServerPolicyValidator(policyInput?: PasswordPolicy | PolicyPresetName) {
  const engine = createPasswordEngine(policyInput);

  return Object.freeze({
    getPolicy: () => engine.getPolicy(),
    validate(password: string, context?: EvaluationContext): ServerValidationResult {
      const evaluation = engine.evaluate(password, context);
      const failingRules = evaluation.rules.filter((r) => r.required && !r.passed);
      return Object.freeze({
        accepted: evaluation.valid,
        status: evaluation.valid ? 200 : 422,
        reasonCodes: evaluation.weaknessCodes,
        errorMessage: evaluation.valid
          ? null
          : (failingRules[0]?.message ?? 'Password does not meet the required policy.'),
        evaluation,
      });
    },
  });
}

/**
 * Produces a strictly non-sensitive summary suitable for backend audit logs or metrics.
 * Contains NO raw password, NO matched substrings, and NO user hints.
 */
export function sanitizeEvaluationForLog(result: EvaluationResult): LogSafeEvaluationSummary {
  return Object.freeze({
    accepted: result.valid,
    score: result.score,
    strengthLabel: result.strengthLabel,
    preset: result.preset,
    mode: result.mode,
    length: result.length,
    weaknessCodes: Object.freeze([...result.weaknessCodes]),
    evaluatedLocally: true as const,
  });
}
