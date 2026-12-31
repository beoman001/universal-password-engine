import { afterEach, describe, expect, it } from 'vitest';
import {
  registerUpePasswordField,
  type UpePasswordFieldElement,
} from '@universal-password-engine/web-component';

describe('Web Component (<upe-password-field>)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('registers, renders Shadow DOM, evaluates input, toggles visibility, and resets', () => {
    registerUpePasswordField();
    const el = document.createElement('upe-password-field') as UpePasswordFieldElement;
    el.setAttribute('label', 'Account password');
    el.setAttribute('preset', 'SMART');
    el.setAttribute('min-length', '12');
    document.body.appendChild(el);

    const shadow = el.shadowRoot!;
    expect(shadow).toBeTruthy();
    expect(shadow.querySelector('label')?.textContent).toBe('Account password');

    const input = shadow.querySelector('input')!;
    const toggleBtn = shadow.querySelector('button.toggle-btn') as HTMLButtonElement;
    expect(input.type).toBe('password');
    toggleBtn.click();
    expect(input.type).toBe('text');
    expect(toggleBtn.getAttribute('aria-pressed')).toBe('true');

    let eventCount = 0;
    el.addEventListener('upe-evaluate', () => {
      eventCount += 1;
    });

    input.value = 'velvet harbor lantern cedar';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(eventCount).toBe(1);
    expect(el.isValid()).toBe(true);
    expect(el.result?.passphrase.isPassphrase).toBe(true);

    el.reset();
    expect(input.value).toBe('');
    expect(input.type).toBe('password');
    expect(el.result?.empty).toBe(true);
  });
});
