import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import {
  createServerPolicyValidator,
  sanitizeEvaluationForLog,
} from '@universal-password-engine/core';

const scrypt = promisify(scryptCallback);

// Configure once on your OWN backend server (never send passwords to UPE!).
const validator = createServerPolicyValidator({
  preset: 'SMART',
  minLength: 12,
  customBannedWords: ['examplebank'],
});

/**
 * Reference handler showing safe server-side validation + slow password hashing.
 * For production systems, prefer Argon2id (e.g., via an audited native binding)
 * or scrypt with tuned memory/CPU parameters matching OWASP guidance.
 */
export async function handleRegistrationPassword(
  rawPassword: string,
  userEmailLocalPart?: string
): Promise<
  | { ok: true; passwordHash: string }
  | { ok: false; status: 422; error: string; reasonCodes: readonly string[] }
> {
  const check = validator.validate(rawPassword, {
    userInputs: userEmailLocalPart ? [userEmailLocalPart] : undefined,
  });

  if (!check.accepted) {
    // Safe to log structured non-sensitive metrics (NO password, NO hints).
    const _logSafe = sanitizeEvaluationForLog(check.evaluation);
    void _logSafe;

    return {
      ok: false,
      status: 422,
      error: check.errorMessage ?? 'Password does not meet policy requirements.',
      reasonCodes: check.reasonCodes,
    };
  }

  // Hash immediately with a per-user random salt and discard plaintext.
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(rawPassword, salt, 64)) as Buffer;
  const passwordHash = `scrypt$${salt}$${derivedKey.toString('hex')}`;

  return { ok: true, passwordHash };
}
