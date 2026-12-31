import { afterEach, describe, expect, it, vi } from 'vitest';
import { attachToInput, UniversalPasswordSDK } from 'universal-password-engine';

describe('JavaScript SDK', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('attaches to input, renders accessible feedback, and blocks invalid submit', () => {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.type = 'password';
    input.id = 'pw';
    form.appendChild(input);
    document.body.appendChild(form);

    const onInvalidSubmit = vi.fn();
    const instance = attachToInput('#pw', {
      policy: { preset: 'STANDARD', minLength: 10 },
      preventSubmit: true,
      onInvalidSubmit,
    });

    input.value = 'weak';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(instance.isValid()).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBe('true');

    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(submitEvent);
    expect(submitEvent.defaultPrevented).toBe(true);
    expect(onInvalidSubmit).toHaveBeenCalledTimes(1);

    input.value = 'CedarHarbor49!Maple';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(instance.isValid()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('false');

    instance.updatePolicy({ preset: 'ADVANCED', minLength: 24 });
    expect(instance.isValid()).toBe(false);

    instance.destroy();
    expect(document.querySelector('[data-upe-widget="true"]')).toBeNull();
  });

  it('supports class-based UniversalPasswordSDK facade', () => {
    const sdk = new UniversalPasswordSDK('SMART');
    expect(sdk.getPolicy().mode).toBe('smart');
    expect(sdk.evaluate('cobalt lantern river cedar').valid).toBe(true);
  });
});
