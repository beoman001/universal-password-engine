import {
  createPasswordEngine,
  evaluatePassword,
  POLICY_PRESETS,
  type EvaluationContext,
  type EvaluationResult,
  type NormalizedPolicy,
  type PasswordEngine,
  type PasswordPolicy,
  type PolicyPresetName,
} from '@universal-password-engine/core';
import {
  applyThemeVariables,
  buildWidgetDom,
  DEFAULT_SDK_CSS,
  injectDefaultStyles,
  renderEvaluation,
  type UpeTheme,
} from './ui';

export interface AttachOptions {
  /** Password policy config or preset name. Defaults to 'STANDARD'. */
  policy?: PasswordPolicy | PolicyPresetName;
  /** Optional container where the feedback UI should be rendered. Defaults to right after the input. */
  container?: HTMLElement | string;
  /** Render built-in strength & requirements UI. Defaults to true. */
  renderUI?: boolean;
  /** Display the requirements checklist. Defaults to true. */
  showRequirements?: boolean;
  /** Display actionable warnings and suggestions. Defaults to true. */
  showSuggestions?: boolean;
  /** Display "Checked locally" privacy note. Defaults to true. */
  showPrivacyBadge?: boolean;
  /** Prevent enclosing <form> submission while policy is not met. Defaults to true. */
  preventSubmit?: boolean;
  /** Update native HTML constraint validation (setCustomValidity). Defaults to true. */
  useConstraintValidation?: boolean;
  /** Automatically inject default stylesheet into document head. Defaults to true. */
  injectStyles?: boolean;
  /** Optional CSP nonce for injected default <style> element. */
  styleNonce?: string;
  /** Optional CSS variable theme overrides. */
  theme?: UpeTheme;
  /** Extra CSS class applied to the generated widget container. */
  className?: string;
  /** Optional transient context provider (e.g., email/username hint values). */
  getContext?: () => EvaluationContext | undefined;
  /** Callback invoked on every evaluation with a sanitized, password-free result. */
  onEvaluate?: (result: EvaluationResult) => void;
  /** Callback invoked when submit is blocked by the policy. */
  onInvalidSubmit?: (result: EvaluationResult) => void;
}

export interface AttachedInstance {
  /** Returns the latest sanitized evaluation result (never contains password). */
  getLastResult(): EvaluationResult | null;
  /** Returns true if the current password input satisfies the policy. */
  isValid(): boolean;
  /** Forces an immediate re-evaluation of the attached input. */
  evaluateNow(): EvaluationResult;
  /** Updates policy without reloading or re-attaching listeners. */
  updatePolicy(policy: PasswordPolicy | PolicyPresetName): EvaluationResult;
  /** Removes event listeners and injected DOM elements. */
  destroy(): void;
}

let instanceCounter = 0;

function resolveElement<T extends HTMLElement>(target: T | string): T {
  if (typeof target !== 'string') return target;
  const el = document.querySelector<T>(target);
  if (!el) {
    throw new Error(`UniversalPasswordEngine: Could not find element matching "${target}".`);
  }
  return el;
}

/**
 * Attaches local password evaluation to an existing <input type="password"> element.
 * Passwords are read transiently in memory during evaluation and never stored or transmitted.
 */
export function attachToInput(
  inputOrSelector: HTMLInputElement | string,
  options: AttachOptions = {}
): AttachedInstance {
  const input = resolveElement<HTMLInputElement>(inputOrSelector);
  if (input.getAttribute('data-upe-attached') === 'true') {
    throw new Error('UniversalPasswordEngine: This input already has an attached instance.');
  }
  input.setAttribute('data-upe-attached', 'true');
  const renderUI = options.renderUI ?? true;
  const showRequirements = options.showRequirements ?? true;
  const showSuggestions = options.showSuggestions ?? true;
  const showPrivacyBadge = options.showPrivacyBadge ?? true;
  const preventSubmit = options.preventSubmit ?? true;
  const useConstraintValidation = options.useConstraintValidation ?? true;
  const shouldInjectStyles = options.injectStyles ?? true;

  let engine: PasswordEngine = createPasswordEngine(options.policy);
  let lastResult: EvaluationResult | null = null;
  const idPrefix = `upe-${(instanceCounter += 1)}`;
  const prevDescribedBy = input.getAttribute('aria-describedby');

  let widget: ReturnType<typeof buildWidgetDom> | null = null;
  if (renderUI) {
    if (shouldInjectStyles) {
      injectDefaultStyles(options.styleNonce);
    }
    widget = buildWidgetDom(
      idPrefix,
      showRequirements,
      showSuggestions,
      showPrivacyBadge,
      options.className
    );
    applyThemeVariables(widget.root, options.theme);

    if (options.container) {
      const mount = resolveElement<HTMLElement>(options.container);
      mount.appendChild(widget.root);
    } else {
      input.insertAdjacentElement('afterend', widget.root);
    }

    const describedIds = [prevDescribedBy, `${idPrefix}-strength`].filter(Boolean).join(' ');
    input.setAttribute('aria-describedby', describedIds);
  }

  function applyResult(result: EvaluationResult): void {
    lastResult = result;

    if (!result.empty) {
      input.setAttribute('aria-invalid', result.valid ? 'false' : 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }

    if (useConstraintValidation) {
      if (!result.empty && !result.valid) {
        const firstFailing = result.rules.find((r) => r.required && !r.passed);
        input.setCustomValidity(
          firstFailing ? firstFailing.message : 'Password does not meet the required policy.'
        );
      } else {
        input.setCustomValidity('');
      }
    }

    if (widget) {
      renderEvaluation(widget, result, showRequirements, showSuggestions);
    }

    options.onEvaluate?.(result);
  }

  function evaluateNow(): EvaluationResult {
    const context = options.getContext?.();
    const result = engine.evaluate(input.value, context);
    applyResult(result);
    return result;
  }

  const handleInput = (): void => {
    evaluateNow();
  };

  const form = input.form;
  const handleSubmit = (event: SubmitEvent): void => {
    if (!preventSubmit) return;
    const result = evaluateNow();
    if (!result.valid) {
      event.preventDefault();
      event.stopPropagation();
      input.focus();
      options.onInvalidSubmit?.(result);
    }
  };

  input.addEventListener('input', handleInput);
  if (form && preventSubmit) {
    form.addEventListener('submit', handleSubmit);
  }

  // Initial render (does not flag empty fields as invalid)
  evaluateNow();

  return {
    getLastResult(): EvaluationResult | null {
      return lastResult;
    },
    isValid(): boolean {
      return evaluateNow().valid;
    },
    evaluateNow,
    updatePolicy(nextPolicy: PasswordPolicy | PolicyPresetName): EvaluationResult {
      engine = createPasswordEngine(nextPolicy);
      return evaluateNow();
    },
    destroy(): void {
      input.removeEventListener('input', handleInput);
      if (form && preventSubmit) {
        form.removeEventListener('submit', handleSubmit);
      }
      if (useConstraintValidation) {
        input.setCustomValidity('');
      }
      input.removeAttribute('aria-invalid');
      input.removeAttribute('data-upe-attached');
      if (prevDescribedBy) {
        input.setAttribute('aria-describedby', prevDescribedBy);
      } else {
        input.removeAttribute('aria-describedby');
      }
      if (widget?.root.parentNode) {
        widget.root.parentNode.removeChild(widget.root);
      }
      widget = null;
      lastResult = null;
    },
  };
}

/**
 * Class-based facade for developers who prefer an object-oriented SDK API.
 */
export class UniversalPasswordSDK {
  private readonly engine: PasswordEngine;

  constructor(policy?: PasswordPolicy | PolicyPresetName) {
    this.engine = createPasswordEngine(policy);
  }

  getPolicy(): NormalizedPolicy {
    return this.engine.getPolicy();
  }

  evaluate(password: string, context?: EvaluationContext): EvaluationResult {
    return this.engine.evaluate(password, context);
  }

  attach(
    inputOrSelector: HTMLInputElement | string,
    options: Omit<AttachOptions, 'policy'> = {}
  ): AttachedInstance {
    return attachToInput(inputOrSelector, {
      ...options,
      policy: this.engine.getPolicy(),
    });
  }
}

export {
  createPasswordEngine,
  evaluatePassword,
  POLICY_PRESETS,
  DEFAULT_SDK_CSS,
  injectDefaultStyles,
  type UpeTheme,
  type EvaluationContext,
  type EvaluationResult,
  type NormalizedPolicy,
  type PasswordEngine,
  type PasswordPolicy,
  type PolicyPresetName,
};
export type {
  EvaluationFeedback,
  PassphraseAssessment,
  PolicyMode,
  RuleId,
  RuleResult,
  StrengthLabel,
  StrengthScore,
  WeaknessCode,
} from '@universal-password-engine/core';
