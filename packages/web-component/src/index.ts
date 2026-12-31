import {
  createPasswordEngine,
  isPresetName,
  type EvaluationResult,
  type PasswordEngine,
  type PasswordPolicy,
  type PolicyPresetName,
  type StrengthScore,
} from '@universal-password-engine/core';

const SHADOW_STYLES = `
:host {
  display: block;
  font-family: var(--upe-font, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
  color: var(--upe-fg, #09090b);
  --upe-internal-bg: var(--upe-bg, #ffffff);
  --upe-internal-surface: var(--upe-surface, #f4f4f5);
  --upe-internal-border: var(--upe-border, #d4d4d8);
  --upe-internal-muted: var(--upe-muted, #52525b);
  --upe-internal-accent: var(--upe-accent, #0f766e);
  --upe-internal-radius: var(--upe-radius, 0.625rem);
  --upe-internal-focus: var(--upe-focus-ring, #0d9488);
  --upe-internal-vw: var(--upe-c-very-weak, #dc2626);
  --upe-internal-w: var(--upe-c-weak, #ea580c);
  --upe-internal-f: var(--upe-c-fair, #ca8a04);
  --upe-internal-s: var(--upe-c-strong, #0d9488);
  --upe-internal-vs: var(--upe-c-very-strong, #059669);
}

@media (prefers-color-scheme: dark) {
  :host([data-theme="auto"]),
  :host(:not([data-theme="light"])) {
    color: var(--upe-fg, #fafafa);
    --upe-internal-bg: var(--upe-bg, #18181b);
    --upe-internal-surface: var(--upe-surface, #27272a);
    --upe-internal-border: var(--upe-border, #3f3f46);
    --upe-internal-muted: var(--upe-muted, #a1a1aa);
  }
}

:host([data-theme="dark"]) {
  color: var(--upe-fg, #fafafa);
  --upe-internal-bg: var(--upe-bg, #18181b);
  --upe-internal-surface: var(--upe-surface, #27272a);
  --upe-internal-border: var(--upe-border, #3f3f46);
  --upe-internal-muted: var(--upe-muted, #a1a1aa);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

label {
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.4;
}

.privacy-badge {
  font-size: 0.75rem;
  color: var(--upe-internal-muted);
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 3.5rem 0.65rem 0.85rem;
  font: inherit;
  font-size: 0.9375rem;
  color: inherit;
  background: var(--upe-internal-bg);
  border: 1px solid var(--upe-internal-border);
  border-radius: var(--upe-internal-radius);
  outline: none;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

input:focus-visible {
  border-color: var(--upe-internal-focus);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--upe-internal-focus) 25%, transparent);
}

input[aria-invalid="true"] {
  border-color: var(--upe-internal-vw);
}

input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.toggle-btn {
  position: absolute;
  right: 0.4rem;
  min-height: 2rem;
  min-width: 2.75rem;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 0.375rem;
  padding: 0.35rem 0.6rem;
  font: inherit;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--upe-internal-muted);
  cursor: pointer;
}

.toggle-btn:hover {
  color: inherit;
  background: var(--upe-internal-surface);
}

.toggle-btn:focus-visible {
  outline: 2px solid var(--upe-internal-focus);
  outline-offset: 1px;
}

.meter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8125rem;
}

.strength-text {
  font-weight: 600;
}

.validity-tag {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.125rem 0.5rem;
  border-radius: 9999px;
  border: 1px solid var(--upe-internal-border);
  color: var(--upe-internal-muted);
}

.validity-tag[data-valid="true"] {
  color: var(--upe-internal-vs);
  border-color: color-mix(in srgb, var(--upe-internal-vs) 45%, transparent);
}

.validity-tag[data-valid="false"] {
  color: var(--upe-internal-vw);
  border-color: color-mix(in srgb, var(--upe-internal-vw) 45%, transparent);
}

.meter-track {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.25rem;
  height: 0.375rem;
}

.segment {
  border-radius: 9999px;
  background: var(--upe-internal-border);
  transition: background-color 180ms ease;
}

.segment[data-active="true"][data-tier="very-weak"] { background: var(--upe-internal-vw); }
.segment[data-active="true"][data-tier="weak"] { background: var(--upe-internal-w); }
.segment[data-active="true"][data-tier="fair"] { background: var(--upe-internal-f); }
.segment[data-active="true"][data-tier="strong"] { background: var(--upe-internal-s); }
.segment[data-active="true"][data-tier="very-strong"] { background: var(--upe-internal-vs); }

.requirements {
  list-style: none;
  margin: 0.125rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}

.req {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  font-size: 0.8125rem;
  color: var(--upe-internal-muted);
}

.req[data-passed="true"] {
  color: var(--upe-internal-vs);
}

.req-icon {
  width: 1rem;
  text-align: center;
  flex: 0 0 auto;
  font-weight: 700;
}

.feedback {
  margin-top: 0.25rem;
  padding: 0.625rem 0.75rem;
  border-radius: var(--upe-internal-radius);
  border: 1px solid var(--upe-internal-border);
  background: var(--upe-internal-surface);
  font-size: 0.8125rem;
}

.warning {
  margin: 0 0 0.25rem;
  font-weight: 600;
  color: var(--upe-internal-vw);
}

.suggestions {
  margin: 0;
  padding-left: 1.125rem;
  color: var(--upe-internal-muted);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (prefers-reduced-motion: reduce) {
  input,
  .segment {
    transition: none;
  }
}
`;

function parseBoolAttr(el: HTMLElement, name: string): boolean | undefined {
  if (!el.hasAttribute(name)) return undefined;
  const raw = el.getAttribute(name);
  if (raw === '' || raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  return undefined;
}

function parseIntAttr(el: HTMLElement, name: string): number | undefined {
  if (!el.hasAttribute(name)) return undefined;
  const num = Number(el.getAttribute(name));
  return Number.isFinite(num) ? Math.floor(num) : undefined;
}

/**
 * Framework-independent accessible Web Component (<upe-password-field>).
 *
 * Uses Shadow DOM with delegatesFocus and ElementInternals form association
 * so it participates natively in <form> submission and validation.
 * Raw passwords are never emitted in events, logs, storage, or network requests.
 */
export class UpePasswordFieldElement extends HTMLElement {
  static formAssociated = true;

  static get observedAttributes(): string[] {
    return [
      'preset',
      'mode',
      'min-length',
      'max-length',
      'require-uppercase',
      'require-lowercase',
      'require-numbers',
      'require-special',
      'allow-spaces',
      'min-score',
      'label',
      'placeholder',
      'name',
      'autocomplete',
      'required',
      'disabled',
      'show-toggle',
      'show-requirements',
      'show-suggestions',
      'show-privacy-badge',
      'nonce',
    ];
  }

  private readonly internals: ElementInternals | null;
  private readonly shadow: ShadowRoot;
  private readonly styleEl: HTMLStyleElement;
  private readonly inputEl: HTMLInputElement;
  private readonly labelEl: HTMLLabelElement;
  private readonly privacyBadgeEl: HTMLSpanElement;
  private readonly toggleBtn: HTMLButtonElement;
  private readonly strengthTextEl: HTMLSpanElement;
  private readonly validityTagEl: HTMLSpanElement;
  private readonly segments: HTMLDivElement[] = [];
  private readonly requirementsListEl: HTMLUListElement;
  private readonly feedbackBoxEl: HTMLDivElement;
  private readonly warningEl: HTMLParagraphElement;
  private readonly suggestionsEl: HTMLUListElement;
  private readonly liveRegionEl: HTMLDivElement;

  private engine: PasswordEngine = createPasswordEngine('STANDARD');
  private customPolicy: PasswordPolicy | null = null;
  private lastResult: EvaluationResult | null = null;

  constructor() {
    super();
    this.internals = typeof this.attachInternals === 'function' ? this.attachInternals() : null;
    this.shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });

    this.styleEl = document.createElement('style');
    this.styleEl.textContent = SHADOW_STYLES;
    this.shadow.appendChild(this.styleEl);

    const field = document.createElement('div');
    field.className = 'field';

    const labelRow = document.createElement('div');
    labelRow.className = 'label-row';

    this.labelEl = document.createElement('label');
    this.labelEl.htmlFor = 'upe-input';
    this.labelEl.textContent = 'Password';
    labelRow.appendChild(this.labelEl);

    this.privacyBadgeEl = document.createElement('span');
    this.privacyBadgeEl.className = 'privacy-badge';
    this.privacyBadgeEl.textContent = 'Evaluated locally';
    labelRow.appendChild(this.privacyBadgeEl);

    field.appendChild(labelRow);

    const inputWrap = document.createElement('div');
    inputWrap.className = 'input-wrap';

    this.inputEl = document.createElement('input');
    this.inputEl.id = 'upe-input';
    this.inputEl.type = 'password';
    this.inputEl.autocomplete = 'new-password';
    this.inputEl.setAttribute('aria-describedby', 'upe-strength-status upe-requirements');
    inputWrap.appendChild(this.inputEl);

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.type = 'button';
    this.toggleBtn.className = 'toggle-btn';
    this.toggleBtn.textContent = 'Show';
    this.toggleBtn.setAttribute('aria-label', 'Show password');
    this.toggleBtn.setAttribute('aria-pressed', 'false');
    inputWrap.appendChild(this.toggleBtn);

    field.appendChild(inputWrap);

    const meterHeader = document.createElement('div');
    meterHeader.className = 'meter-header';

    this.strengthTextEl = document.createElement('span');
    this.strengthTextEl.id = 'upe-strength-status';
    this.strengthTextEl.className = 'strength-text';
    this.strengthTextEl.textContent = 'Strength: waiting for input';
    meterHeader.appendChild(this.strengthTextEl);

    this.validityTagEl = document.createElement('span');
    this.validityTagEl.className = 'validity-tag';
    this.validityTagEl.hidden = true;
    meterHeader.appendChild(this.validityTagEl);

    field.appendChild(meterHeader);

    const track = document.createElement('div');
    track.className = 'meter-track';
    track.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 5; i += 1) {
      const seg = document.createElement('div');
      seg.className = 'segment';
      seg.setAttribute('data-active', 'false');
      this.segments.push(seg);
      track.appendChild(seg);
    }
    field.appendChild(track);

    this.requirementsListEl = document.createElement('ul');
    this.requirementsListEl.id = 'upe-requirements';
    this.requirementsListEl.className = 'requirements';
    this.requirementsListEl.setAttribute('aria-label', 'Password requirements');
    field.appendChild(this.requirementsListEl);

    this.feedbackBoxEl = document.createElement('div');
    this.feedbackBoxEl.className = 'feedback';
    this.feedbackBoxEl.hidden = true;

    this.warningEl = document.createElement('p');
    this.warningEl.className = 'warning';
    this.warningEl.hidden = true;
    this.feedbackBoxEl.appendChild(this.warningEl);

    this.suggestionsEl = document.createElement('ul');
    this.suggestionsEl.className = 'suggestions';
    this.feedbackBoxEl.appendChild(this.suggestionsEl);

    field.appendChild(this.feedbackBoxEl);

    this.liveRegionEl = document.createElement('div');
    this.liveRegionEl.className = 'sr-only';
    this.liveRegionEl.setAttribute('aria-live', 'polite');
    this.liveRegionEl.setAttribute('aria-atomic', 'true');
    field.appendChild(this.liveRegionEl);

    this.shadow.appendChild(field);
  }

  connectedCallback(): void {
    const nonce = this.getAttribute('nonce');
    if (nonce) {
      this.styleEl.setAttribute('nonce', nonce);
    }
    this.inputEl.addEventListener('input', this.handleInput);
    this.toggleBtn.addEventListener('click', this.handleToggleVisibility);
    this.syncInputAttributes();
    this.rebuildEngine();
    this.evaluateAndRender(false);
  }

  disconnectedCallback(): void {
    this.inputEl.removeEventListener('input', this.handleInput);
    this.toggleBtn.removeEventListener('click', this.handleToggleVisibility);
  }

  attributeChangedCallback(name: string): void {
    if (name === 'nonce') {
      const nonce = this.getAttribute('nonce');
      if (nonce) this.styleEl.setAttribute('nonce', nonce);
      else this.styleEl.removeAttribute('nonce');
      return;
    }
    if (
      name === 'label' ||
      name === 'placeholder' ||
      name === 'name' ||
      name === 'autocomplete' ||
      name === 'required' ||
      name === 'disabled' ||
      name === 'show-toggle' ||
      name === 'show-privacy-badge'
    ) {
      this.syncInputAttributes();
      return;
    }
    this.rebuildEngine();
    this.evaluateAndRender(false);
  }

  formResetCallback(): void {
    this.reset();
  }

  get policy(): PasswordPolicy {
    return this.engine.getPolicy();
  }

  set policy(next: PasswordPolicy | PolicyPresetName) {
    this.customPolicy = typeof next === 'string' ? { preset: next } : { ...next };
    this.rebuildEngine();
    this.evaluateAndRender(false);
  }

  /** Returns the latest sanitized EvaluationResult (never contains raw password). */
  get result(): EvaluationResult | null {
    return this.lastResult;
  }

  isValid(): boolean {
    return this.evaluateAndRender(false).valid;
  }

  override focus(options?: FocusOptions): void {
    this.inputEl.focus(options);
  }

  reset(): void {
    this.inputEl.value = '';
    this.inputEl.type = 'password';
    this.toggleBtn.textContent = 'Show';
    this.toggleBtn.setAttribute('aria-label', 'Show password');
    this.toggleBtn.setAttribute('aria-pressed', 'false');
    this.evaluateAndRender(false);
  }

  private readonly handleInput = (): void => {
    this.evaluateAndRender(true);
  };

  private readonly handleToggleVisibility = (): void => {
    const showing = this.inputEl.type === 'text';
    this.inputEl.type = showing ? 'password' : 'text';
    this.toggleBtn.textContent = showing ? 'Show' : 'Hide';
    this.toggleBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    this.toggleBtn.setAttribute('aria-pressed', showing ? 'false' : 'true');
  };

  private syncInputAttributes(): void {
    this.labelEl.textContent = this.getAttribute('label') ?? 'Password';
    this.inputEl.placeholder = this.getAttribute('placeholder') ?? 'Enter a strong password';
    const name = this.getAttribute('name');
    if (name) {
      this.inputEl.name = name;
    }
    this.inputEl.autocomplete = (this.getAttribute('autocomplete') ?? 'new-password') as AutoFill;
    this.inputEl.required = this.hasAttribute('required');
    this.inputEl.disabled = this.hasAttribute('disabled');

    const showToggle = parseBoolAttr(this, 'show-toggle') ?? true;
    this.toggleBtn.hidden = !showToggle;

    const showPrivacy = parseBoolAttr(this, 'show-privacy-badge') ?? true;
    this.privacyBadgeEl.hidden = !showPrivacy;
  }

  private rebuildEngine(): void {
    if (this.customPolicy) {
      this.engine = createPasswordEngine(this.customPolicy);
      return;
    }

    const presetAttr = this.getAttribute('preset')?.toUpperCase();
    const policy: PasswordPolicy = {};
    if (isPresetName(presetAttr)) {
      policy.preset = presetAttr;
    }
    const modeAttr = this.getAttribute('mode');
    if (modeAttr === 'smart' || modeAttr === 'strict') {
      policy.mode = modeAttr;
    }

    const minLength = parseIntAttr(this, 'min-length');
    const maxLength = parseIntAttr(this, 'max-length');
    const minScore = parseIntAttr(this, 'min-score');
    if (minLength !== undefined) policy.minLength = minLength;
    if (maxLength !== undefined) policy.maxLength = maxLength;
    if (minScore !== undefined && minScore >= 0 && minScore <= 4) {
      policy.minScore = minScore as StrengthScore;
    }

    const reqUpper = parseBoolAttr(this, 'require-uppercase');
    const reqLower = parseBoolAttr(this, 'require-lowercase');
    const reqNumbers = parseBoolAttr(this, 'require-numbers');
    const reqSpecial = parseBoolAttr(this, 'require-special');
    const allowSpaces = parseBoolAttr(this, 'allow-spaces');
    if (reqUpper !== undefined) policy.requireUppercase = reqUpper;
    if (reqLower !== undefined) policy.requireLowercase = reqLower;
    if (reqNumbers !== undefined) policy.requireNumbers = reqNumbers;
    if (reqSpecial !== undefined) policy.requireSpecialChars = reqSpecial;
    if (allowSpaces !== undefined) policy.allowSpaces = allowSpaces;

    this.engine = createPasswordEngine(policy);
  }

  private evaluateAndRender(emitEvents: boolean): EvaluationResult {
    const prevValid = this.lastResult?.valid ?? false;
    const rawValue = this.inputEl.value;
    const result = this.engine.evaluate(rawValue);
    this.lastResult = result;

    // Update form internals without exposing raw password outside form submission.
    if (this.internals) {
      if (typeof this.internals.setFormValue === 'function') {
        this.internals.setFormValue(rawValue);
      }
      if (typeof this.internals.setValidity === 'function') {
        if (this.hasAttribute('required') && result.empty) {
          this.internals.setValidity({ valueMissing: true }, 'Please enter a password.', this.inputEl);
        } else if (!result.empty && !result.valid) {
          const firstFailing = result.rules.find((r) => r.required && !r.passed);
          this.internals.setValidity(
            { customError: true },
            firstFailing?.message ?? 'Password does not meet the required policy.',
            this.inputEl
          );
        } else {
          this.internals.setValidity({});
        }
      }
    }

    if (result.empty) {
      this.inputEl.removeAttribute('aria-invalid');
      this.strengthTextEl.textContent = 'Strength: waiting for input';
      this.validityTagEl.hidden = true;
      this.liveRegionEl.textContent = '';
    } else {
      this.inputEl.setAttribute('aria-invalid', result.valid ? 'false' : 'true');
      this.strengthTextEl.textContent = `Strength: ${result.strengthTitle}`;
      this.validityTagEl.hidden = false;
      this.validityTagEl.textContent = result.valid ? 'Meets policy' : 'Needs improvement';
      this.validityTagEl.setAttribute('data-valid', result.valid ? 'true' : 'false');
      this.liveRegionEl.textContent = `Password strength ${result.strengthTitle}. ${
        result.valid ? 'Meets policy.' : 'Does not yet meet policy.'
      }`;
    }

    for (let i = 0; i < this.segments.length; i += 1) {
      const seg = this.segments[i];
      if (!seg) continue;
      seg.setAttribute('data-active', i < result.meterLevel ? 'true' : 'false');
      seg.setAttribute('data-tier', result.strengthLabel);
    }

    const showReq = parseBoolAttr(this, 'show-requirements') ?? true;
    this.requirementsListEl.hidden = !showReq;
    if (showReq) {
      this.requirementsListEl.textContent = '';
      for (const rule of result.rules) {
        const li = document.createElement('li');
        li.className = 'req';
        li.setAttribute('data-passed', rule.passed ? 'true' : 'false');

        const icon = document.createElement('span');
        icon.className = 'req-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = rule.passed ? '✓' : rule.required ? '✗' : '•';

        const text = document.createElement('span');
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = rule.passed ? 'Met: ' : rule.required ? 'Required: ' : 'Recommended: ';
        text.appendChild(sr);
        text.appendChild(document.createTextNode(rule.label));

        li.appendChild(icon);
        li.appendChild(text);
        this.requirementsListEl.appendChild(li);
      }
    }

    const showSuggestions = parseBoolAttr(this, 'show-suggestions') ?? true;
    if (showSuggestions && !result.empty) {
      const hasWarning = Boolean(result.feedback.warning);
      const hasSuggestions = result.feedback.suggestions.length > 0;
      this.feedbackBoxEl.hidden = !(hasWarning || hasSuggestions);
      this.warningEl.hidden = !hasWarning;
      this.warningEl.textContent = result.feedback.warning ?? '';
      this.suggestionsEl.textContent = '';
      for (const s of result.feedback.suggestions) {
        const li = document.createElement('li');
        li.textContent = s;
        this.suggestionsEl.appendChild(li);
      }
    } else {
      this.feedbackBoxEl.hidden = true;
    }

    if (emitEvents) {
      // PRIVACY: Only sanitized EvaluationResult is ever included in event detail.
      this.dispatchEvent(
        new CustomEvent<EvaluationResult>('upe-evaluate', {
          detail: result,
          bubbles: true,
          composed: true,
        })
      );
      if (result.valid !== prevValid) {
        this.dispatchEvent(
          new CustomEvent<{ valid: boolean }>('upe-validity-change', {
            detail: { valid: result.valid },
            bubbles: true,
            composed: true,
          })
        );
      }
    }

    return result;
  }
}

export function registerUpePasswordField(tagName = 'upe-password-field'): void {
  if (typeof window === 'undefined' || typeof customElements === 'undefined') return;
  if (!customElements.get(tagName)) {
    customElements.define(tagName, UpePasswordFieldElement);
  }
}

// Auto-register when loaded via script tag in browser
if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  registerUpePasswordField();
}

export { createPasswordEngine };
export type { EvaluationResult, PasswordPolicy, PolicyPresetName };
