import { describe, expect, it } from 'vitest';
import {
  createPasswordEngine,
  evaluatePassword,
  POLICY_PRESETS,
} from '@universal-password-engine/core';

describe('Core Password Engine', () => {
  it('handles empty password cleanly', () => {
    const result = evaluatePassword('', 'STANDARD');
    expect(result.empty).toBe(true);
    expect(result.valid).toBe(false);
    expect(result.score).toBe(0);
    expect(result.meterLevel).toBe(0);
    expect(result.weaknessCodes).toContain('empty');
    expect(result.privacy).toEqual({
      evaluatedLocally: true,
      transmitted: false,
      stored: false,
    });
  });

  it('is deterministic across repeated evaluations', () => {
    const engine = createPasswordEngine('SMART');
    const a = engine.evaluate('cobalt lantern river cedar');
    const b = engine.evaluate('cobalt lantern river cedar');
    expect(a).toEqual(b);
  });

  it('rejects common passwords across all presets', () => {
    for (const preset of ['BASIC', 'STANDARD', 'ADVANCED', 'SMART'] as const) {
      const res = evaluatePassword('password123', preset);
      expect(res.valid).toBe(false);
      expect(res.weaknessCodes).toContain('common_password');
    }
  });

  it('detects repeated characters and sequential/keyboard patterns', () => {
    const repeated = evaluatePassword('Xyz!aaaa9999', 'STANDARD');
    expect(repeated.weaknessCodes).toContain('repeated_characters');
    expect(repeated.valid).toBe(false);

    const seq = evaluatePassword('Abcd1234!Q', 'STANDARD');
    expect(seq.weaknessCodes).toContain('sequential_pattern');
    expect(seq.valid).toBe(false);

    const keyboard = evaluatePassword('Qwerty9876!Z', 'STANDARD');
    expect(keyboard.weaknessCodes).toContain('keyboard_pattern');
  });

  it('supports BASIC preset for general websites', () => {
    expect(evaluatePassword('12345678', 'BASIC').valid).toBe(false);
    expect(evaluatePassword('mango-harbor-9', 'BASIC').valid).toBe(true);
  });

  it('enforces STANDARD preset requirements', () => {
    expect(evaluatePassword('short1A', 'STANDARD').valid).toBe(false);
    expect(evaluatePassword('alllowercase123', 'STANDARD').valid).toBe(false);
    expect(evaluatePassword('NoDigitsHereAtAll', 'STANDARD').valid).toBe(false);
    expect(evaluatePassword('CedarHarbor49!', 'STANDARD').valid).toBe(true);
  });

  it('enforces ADVANCED preset requirements including special char & min length 14', () => {
    expect(evaluatePassword('CedarHarbor49', 'ADVANCED').valid).toBe(false);
    expect(evaluatePassword('Cedar#49', 'ADVANCED').valid).toBe(false);
    expect(evaluatePassword('Cedar#Harbor49!Oak', 'ADVANCED').valid).toBe(true);
  });

  it('SMART mode accepts strong multi-word passphrases without forced symbols/uppercase', () => {
    const res = evaluatePassword('correct marble lantern velvet spruce', 'SMART');
    expect(res.mode).toBe('smart');
    expect(res.passphrase.isPassphrase).toBe(true);
    expect(res.passphrase.wordCount).toBeGreaterThanOrEqual(4);
    expect(res.valid).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(3);
  });

  it('handles Unicode characters and code-point lengths accurately', () => {
    const emojiPw = '🔑🌲🏔️river-cloud-77';
    const res = evaluatePassword(emojiPw, { preset: 'BASIC', minLength: 10 });
    expect(res.length).toBe(Array.from(emojiPw).length);
    expect(res.characterClasses.special).toBe(true);

    const accented = evaluatePassword('CaféMûreNord91!', 'STANDARD');
    expect(accented.characterClasses.uppercase).toBe(true);
    expect(accented.characterClasses.lowercase).toBe(true);
    expect(accented.characterClasses.numbers).toBe(true);
  });

  it('handles space allowance configuration', () => {
    const allowed = evaluatePassword('granite ocean whisper', {
      preset: 'SMART',
      allowSpaces: true,
    });
    expect(allowed.weaknessCodes).not.toContain('space_not_allowed');

    const disallowed = evaluatePassword('Granite Ocean 99!', {
      preset: 'STANDARD',
      allowSpaces: false,
    });
    expect(disallowed.valid).toBe(false);
    expect(disallowed.weaknessCodes).toContain('space_not_allowed');
  });

  it('supports custom allowedCharacters, forbiddenCharacters, and customBannedWords', () => {
    const forbidden = evaluatePassword('Cedar<Harbor>99!', {
      preset: 'STANDARD',
      forbiddenCharacters: '<>',
    });
    expect(forbidden.valid).toBe(false);
    expect(forbidden.weaknessCodes).toContain('forbidden_character');

    const allowedFail = evaluatePassword('abc123!', {
      preset: 'BASIC',
      minLength: 4,
      allowedCharacters: /^[a-z0-9]$/,
    });
    expect(allowedFail.weaknessCodes).toContain('disallowed_character');
    expect(allowedFail.valid).toBe(false);

    const banned = evaluatePassword('AcmeHarbor49!Maple', {
      preset: 'STANDARD',
      customBannedWords: ['acme'],
    });
    expect(banned.valid).toBe(false);
    expect(banned.weaknessCodes).toContain('banned_word');
  });

  it('enforces maxLength boundary condition', () => {
    const tooLong = 'A1!'.repeat(50);
    const res = evaluatePassword(tooLong, { preset: 'BASIC', maxLength: 64 });
    expect(res.valid).toBe(false);
    expect(res.weaknessCodes).toContain('too_long');
  });

  it('returns frozen immutable policy and result objects', () => {
    expect(Object.isFrozen(POLICY_PRESETS.STANDARD)).toBe(true);
    const engine = createPasswordEngine('STANDARD');
    expect(Object.isFrozen(engine.getPolicy())).toBe(true);
    const result = engine.evaluate('MapleRiver#82');
    expect(Object.isFrozen(result)).toBe(true);

    const derived = engine.withPolicy({ minLength: 16 });
    expect(engine.getPolicy().minLength).toBe(10);
    expect(derived.getPolicy().minLength).toBe(16);
  });
});
