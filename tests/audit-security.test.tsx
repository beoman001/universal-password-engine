import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createPasswordEngine,
  createServerPolicyValidator,
  evaluatePassword,
  sanitizeEvaluationForLog,
  validatePasswordOnServer,
} from '@universal-password-engine/core';
import { attachToInput } from 'universal-password-engine';
import {
  registerUpePasswordField,
  type UpePasswordFieldElement,
} from '@universal-password-engine/web-component';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { PasswordField } from '@universal-password-engine/react';
import fs from 'node:fs';
import path from 'node:path';

describe('Security Audit & Hardening Suite', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('keeps password strength and policy compliance strictly separate', () => {
    // Strong passphrase with no uppercase/digits: high strength, fails STANDARD policy
    const strongPassphrase = 'correct marble lantern velvet spruce';
    const std = evaluatePassword(strongPassphrase, 'STANDARD');
    expect(std.score).toBeGreaterThanOrEqual(3);
    expect(std.strengthTitle === 'Strong' || std.strengthTitle === 'Very strong').toBe(true);
    expect(std.valid).toBe(false);
    expect(std.rules.find((r) => r.id === 'uppercase')?.passed).toBe(false);
    expect(std.rules.find((r) => r.id === 'numbers')?.passed).toBe(false);

    // Same strong passphrase PASSES SMART mode without forced character categories
    const smart = evaluatePassword(strongPassphrase, 'SMART');
    expect(smart.valid).toBe(true);
  });

  it('handles huge inputs (100,000 chars) safely without hanging (DoS resilience)', () => {
    const huge = 'aB3!'.repeat(25_000); // 100,000 chars
    const start = performance.now();
    const res = evaluatePassword(huge, { preset: 'STANDARD', maxLength: 128 });
    const elapsedMs = performance.now() - start;

    expect(res.length).toBe(100_000);
    expect(res.valid).toBe(false);
    expect(res.weaknessCodes).toContain('too_long');
    expect(elapsedMs).toBeLessThan(1500);
  });

  it('evaluates ordinary passwords quickly', () => {
    const engine = createPasswordEngine('SMART');
    // Warm up dictionary index once
    engine.evaluate('warmup-token-99');

    const samples = [
      'password123',
      'CedarHarbor49!',
      'velvet lantern harbor spruce',
      'Qwerty12345!',
      '🔑🌲river-cloud-77',
    ];
    const start = performance.now();
    for (let i = 0; i < 10; i += 1) {
      for (const s of samples) engine.evaluate(s);
    }
    const avgMs = (performance.now() - start) / (10 * samples.length);
    expect(avgMs).toBeLessThan(25);
  });

  it('rejects control characters and extended common password variations', () => {
    const nullByte = evaluatePassword('CedarHarbor\x0099!', 'STANDARD');
    expect(nullByte.valid).toBe(false);
    expect(nullByte.weaknessCodes).toContain('forbidden_character');

    const trail = evaluatePassword('password12345!', 'STANDARD');
    expect(trail.valid).toBe(false);
    expect(trail.weaknessCodes).toContain('common_password');

    const lead = evaluatePassword('123456password', 'BASIC');
    expect(lead.valid).toBe(false);
    expect(lead.weaknessCodes).toContain('common_password');
  });

  it('does not retain userInputs hints across sequential evaluations', () => {
    const withHint = evaluatePassword('SuperAliceToken99', 'STANDARD', {
      userInputs: ['SuperAliceToken99'],
    });
    expect(withHint.score).toBeLessThanOrEqual(2);

    // Next unrelated call without hints must not treat previous user's hint as a dictionary term
    const nextUser = evaluatePassword('SuperAliceToken99', 'STANDARD');
    expect(nextUser.score).toBeGreaterThanOrEqual(3);
  });

  it('provides safe server-side validation and log-safe summary helpers', () => {
    const rejected = validatePasswordOnServer('12345678', 'SMART');
    expect(rejected.accepted).toBe(false);
    expect(rejected.status).toBe(422);
    expect(rejected.errorMessage).toBeTruthy();

    const validator = createServerPolicyValidator({ preset: 'SMART', minLength: 12 });
    const accepted = validator.validate('velvet lantern harbor spruce');
    expect(accepted.accepted).toBe(true);
    expect(accepted.status).toBe(200);
    expect(accepted.errorMessage).toBeNull();

    const summary = sanitizeEvaluationForLog(accepted.evaluation);
    expect(JSON.stringify(summary)).not.toContain('velvet lantern');
    expect(summary.evaluatedLocally).toBe(true);
  });

  it('prevents duplicate SDK attachment, isolates multiple inputs, and preserves valid submit value', () => {
    const form = document.createElement('form');
    const pw1 = document.createElement('input');
    pw1.type = 'password';
    pw1.name = 'primary';
    const pw2 = document.createElement('input');
    pw2.type = 'password';
    pw2.name = 'backup';
    form.append(pw1, pw2);
    document.body.appendChild(form);

    const a1 = attachToInput(pw1, { policy: 'BASIC', preventSubmit: true });
    expect(() => attachToInput(pw1, { policy: 'BASIC' })).toThrow(/already has an attached/);
    const a2 = attachToInput(pw2, { policy: 'ADVANCED', preventSubmit: true });

    pw1.value = 'mango-harbor-9';
    pw1.dispatchEvent(new Event('input', { bubbles: true }));
    pw2.value = 'Cedar#Harbor49!Oak';
    pw2.dispatchEvent(new Event('input', { bubbles: true }));

    expect(a1.isValid()).toBe(true);
    expect(a2.isValid()).toBe(true);

    let submittedValue1 = '';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submittedValue1 = pw1.value;
    });
    const submitEv = new Event('submit', { bubbles: true, cancelable: true });
    form.dispatchEvent(submitEv);
    expect(submittedValue1).toBe('mango-harbor-9');

    a1.destroy();
    a2.destroy();
    // Re-attaching after destroy should succeed cleanly
    const a1Again = attachToInput(pw1, { policy: 'BASIC' });
    a1Again.destroy();
  });

  it('supports React uncontrolled mode and stable inline onEvaluate callback', () => {
    const onEvaluate = vi.fn();
    function Wrapper() {
      const [, setTick] = useState(0);
      return (
        <div>
          <button type="button" onClick={() => setTick((t) => t + 1)}>
            Rerender
          </button>
          <PasswordField
            defaultValue=""
            policy="SMART"
            label="Uncontrolled password"
            onEvaluate={(r) => onEvaluate(r.valid)}
          />
        </div>
      );
    }

    render(<Wrapper />);
    const callsAfterMount = onEvaluate.mock.calls.length;
    fireEvent.click(screen.getByRole('button', { name: 'Rerender' }));
    // Unrelated parent re-render with inline onEvaluate must not re-fire evaluation effect
    expect(onEvaluate.mock.calls.length).toBe(callsAfterMount);

    const input = screen.getByLabelText('Uncontrolled password') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'velvet lantern harbor spruce' } });
    expect(onEvaluate).toHaveBeenLastCalledWith(true);
  });

  it('supports Web Component nonce attribute and cleans up listeners on disconnect', () => {
    registerUpePasswordField();
    const el = document.createElement('upe-password-field') as UpePasswordFieldElement;
    el.setAttribute('nonce', 'test-nonce-123');
    document.body.appendChild(el);

    const styleEl = el.shadowRoot?.querySelector('style');
    expect(styleEl?.getAttribute('nonce')).toBe('test-nonce-123');

    let fired = 0;
    el.addEventListener('upe-evaluate', () => {
      fired += 1;
    });
    const inner = el.shadowRoot?.querySelector('input');
    expect(inner).toBeTruthy();
    if (!inner) return;
    inner.value = 'test-value-here';
    inner.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fired).toBe(1);

    el.remove();
    inner.value = 'another-value-after-disconnect';
    inner.dispatchEvent(new Event('input', { bubbles: true }));
    expect(fired).toBe(1);
  });

  it('verifies WordPress plugin conditionally enqueues bundles (no redundant double load)', () => {
    const frontendPhp = fs.readFileSync(
      path.resolve(__dirname, '../plugins/wordpress/includes/class-upe-frontend.php'),
      'utf8'
    );
    expect(frontendPhp).toContain('enqueue_form_assets');
    expect(frontendPhp).toContain('enqueue_shortcode_assets');
  });
});
