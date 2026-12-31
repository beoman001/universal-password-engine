import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPasswordEngine, evaluatePassword } from '@universal-password-engine/core';
import { attachToInput } from 'universal-password-engine';
import '@universal-password-engine/web-component';

describe('Privacy Guarantees', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.innerHTML = '';
    localStorage.clear();
    sessionStorage.clear();
  });

  it('never calls network, storage, cookie, or console APIs during evaluation', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() => {
      throw new Error('fetch must never be called');
    });
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => {});
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const getItemSpy = vi.spyOn(Storage.prototype, 'getItem');

    const engine = createPasswordEngine('ADVANCED');
    const samples = [
      'password123',
      'UltraSecretToken!9942',
      'correct horse battery staple oak',
      'aaaa1111qwerty',
      'AcmeBannedTerm!2026',
    ];
    for (const pw of samples) {
      engine.evaluate(pw, { userInputs: ['alice'] });
    }

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(logSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    expect(infoSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(getItemSpy).not.toHaveBeenCalled();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe('');
  });

  it('never leaks raw password or matched substrings in EvaluationResult', () => {
    const candidates = [
      'SuperPrivatePassphrase9988!',
      'qwerty123456',
      'MyCompanySecretWord#42',
      'password1234',
    ];
    for (const secret of candidates) {
      const result = evaluatePassword(secret, {
        preset: 'STANDARD',
        customBannedWords: ['mycompany'],
      });
      const serialized = JSON.stringify(result).toLowerCase();
      expect(serialized).not.toContain(secret.toLowerCase());
      expect(serialized).not.toContain('mycompany');
      expect(serialized).not.toContain('qwerty123456');
      expect(serialized).not.toContain('superprivate');
      expect(result.privacy.transmitted).toBe(false);
      expect(result.privacy.stored).toBe(false);
    }
  });

  it('never exposes raw password in SDK callback or Web Component event detail', () => {
    const secret = 'Zx9#UniquePrivatePassphrase!73';
    const input = document.createElement('input');
    input.type = 'password';
    document.body.appendChild(input);

    let capturedSdkJson = '';
    const attached = attachToInput(input, {
      policy: 'SMART',
      onEvaluate(result) {
        capturedSdkJson = JSON.stringify(result);
      },
    });
    input.value = secret;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(capturedSdkJson.toLowerCase()).not.toContain(secret.toLowerCase());
    attached.destroy();

    const wc = document.createElement('upe-password-field') as HTMLElement;
    document.body.appendChild(wc);
    let capturedEventJson = '';
    wc.addEventListener('upe-evaluate', (event) => {
      capturedEventJson = JSON.stringify((event as CustomEvent).detail);
    });
    const inner = wc.shadowRoot?.querySelector('input');
    expect(inner).toBeTruthy();
    if (inner) {
      inner.value = secret;
      inner.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(capturedEventJson.toLowerCase()).not.toContain(secret.toLowerCase());
  });
});
