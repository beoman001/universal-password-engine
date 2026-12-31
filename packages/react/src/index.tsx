import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  createPasswordEngine,
  type EvaluationContext,
  type EvaluationResult,
  type NormalizedPolicy,
  type PasswordPolicy,
  type PolicyPresetName,
} from '@universal-password-engine/core';

export interface UsePasswordEvaluationOptions {
  policy?: PasswordPolicy | PolicyPresetName;
  context?: EvaluationContext;
  onEvaluate?: (result: EvaluationResult) => void;
}

export interface UsePasswordEvaluationReturn {
  result: EvaluationResult;
  policy: NormalizedPolicy;
  isValid: boolean;
}

/**
 * React hook that evaluates a password strictly in local memory using the shared core engine.
 * Never stores, logs, or transmits the password string.
 */
export function usePasswordEvaluation(
  password: string,
  options: UsePasswordEvaluationOptions = {}
): UsePasswordEvaluationReturn {
  const { policy: policyInput, context, onEvaluate } = options;
  const onEvaluateRef = useRef(onEvaluate);
  onEvaluateRef.current = onEvaluate;

  // Serialize stable primitives so inline policy objects don't rebuild the engine unnecessarily
  const policyKey = useMemo(() => {
    if (!policyInput) return 'STANDARD';
    if (typeof policyInput === 'string') return policyInput;
    return JSON.stringify(policyInput, (_k, v) =>
      v instanceof RegExp ? { __regex: v.source, flags: v.flags } : v
    );
  }, [policyInput]);

  const contextKey = useMemo(() => {
    if (!context?.userInputs || context.userInputs.length === 0) return '';
    return JSON.stringify(context.userInputs);
  }, [context]);

  const engine = useMemo(() => createPasswordEngine(policyInput), [policyKey]);

  const result = useMemo(() => {
    const parsedContext = contextKey ? { userInputs: JSON.parse(contextKey) as string[] } : undefined;
    return engine.evaluate(password, parsedContext);
  }, [engine, password, contextKey]);

  useEffect(() => {
    onEvaluateRef.current?.(result);
  }, [result]);

  return {
    result,
    policy: engine.getPolicy(),
    isValid: result.valid,
  };
}

export interface PasswordFieldProps {
  /** Controlled password value. Omit and use defaultValue for uncontrolled mode. */
  value?: string;
  /** Initial value for uncontrolled mode. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  policy?: PasswordPolicy | PolicyPresetName;
  context?: EvaluationContext;
  label?: string;
  name?: string;
  id?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  showToggle?: boolean;
  showRequirements?: boolean;
  showSuggestions?: boolean;
  showPrivacyBadge?: boolean;
  className?: string;
  inputClassName?: string;
  onEvaluate?: (result: EvaluationResult) => void;
}

const TIER_COLORS: Record<EvaluationResult['strengthLabel'], string> = {
  'very-weak': '#dc2626',
  weak: '#ea580c',
  fair: '#ca8a04',
  strong: '#0d9488',
  'very-strong': '#059669',
};

/**
 * Accessible React password input component powered by @universal-password-engine/core.
 * Supports both controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) usage.
 */
export function PasswordField({
  value,
  defaultValue = '',
  onChange,
  policy,
  context,
  label = 'Password',
  name = 'password',
  id,
  placeholder = 'Enter a strong password',
  autoComplete = 'new-password',
  required = false,
  disabled = false,
  showToggle = true,
  showRequirements = true,
  showSuggestions = true,
  showPrivacyBadge = true,
  className,
  inputClassName,
  onEvaluate,
}: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const strengthId = `${inputId}-strength`;
  const requirementsId = `${inputId}-requirements`;
  const [visible, setVisible] = useState(false);
  const [internalValue, setInternalValue] = useState(defaultValue);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const { result } = usePasswordEvaluation(currentValue, { policy, context, onEvaluate });

  const handleChange = (nextValue: string) => {
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
  };

  return (
    <div className={className} data-upe-react="true">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.375rem',
        }}
      >
        <label htmlFor={inputId} style={{ fontWeight: 600, fontSize: '0.875rem' }}>
          {label}
        </label>
        {showPrivacyBadge && (
          <span style={{ fontSize: '0.75rem', color: '#52525b' }}>Evaluated locally</span>
        )}
      </div>

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          id={inputId}
          name={name}
          type={visible ? 'text' : 'password'}
          value={currentValue}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          aria-invalid={result.empty ? undefined : !result.valid}
          aria-describedby={`${strengthId}${showRequirements ? ` ${requirementsId}` : ''}`}
          className={inputClassName}
          style={
            inputClassName
              ? undefined
              : {
                  width: '100%',
                  padding: '0.625rem 3.5rem 0.625rem 0.875rem',
                  borderRadius: '0.5rem',
                  border: `1px solid ${!result.empty && !result.valid ? '#dc2626' : '#a1a1aa'}`,
                  fontSize: '0.9375rem',
                }
          }
        />
        {showToggle && (
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            style={{
              position: 'absolute',
              right: '0.5rem',
              minHeight: '2rem',
              minWidth: '2.75rem',
              background: 'transparent',
              border: 'none',
              padding: '0.25rem 0.5rem',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              color: '#3f3f46',
            }}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      <div
        id={strengthId}
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '0.5rem',
          fontSize: '0.8125rem',
        }}
      >
        <span style={{ fontWeight: 600 }}>
          {result.empty
            ? 'Strength: waiting for input'
            : `Strength: ${result.strengthTitle} (${result.valid ? 'meets policy' : 'needs improvement'})`}
        </span>
      </div>

      <div
        aria-hidden="true"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '0.25rem',
          height: '0.375rem',
          marginTop: '0.375rem',
        }}
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            style={{
              borderRadius: '9999px',
              backgroundColor:
                idx < result.meterLevel ? TIER_COLORS[result.strengthLabel] : '#d4d4d8',
              transition: 'background-color 180ms ease',
            }}
          />
        ))}
      </div>

      {showRequirements && (
        <ul
          id={requirementsId}
          aria-label="Password requirements"
          style={{
            listStyle: 'none',
            padding: 0,
            margin: '0.625rem 0 0',
            display: 'grid',
            gap: '0.25rem',
            fontSize: '0.8125rem',
          }}
        >
          {result.rules.map((rule) => (
            <li
              key={rule.id}
              data-passed={rule.passed}
              style={{
                display: 'flex',
                gap: '0.4rem',
                color: rule.passed ? '#047857' : '#52525b',
              }}
            >
              <span aria-hidden="true" style={{ width: '1rem', fontWeight: 700 }}>
                {rule.passed ? '✓' : rule.required ? '✗' : '•'}
              </span>
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      )}

      {showSuggestions &&
        !result.empty &&
        (result.feedback.warning || result.feedback.suggestions.length > 0) && (
          <div
            style={{
              marginTop: '0.625rem',
              padding: '0.625rem 0.75rem',
              borderRadius: '0.5rem',
              border: '1px solid #d4d4d8',
              fontSize: '0.8125rem',
            }}
          >
            {result.feedback.warning && (
              <p style={{ margin: '0 0 0.25rem', fontWeight: 600, color: '#b91c1c' }}>
                {result.feedback.warning}
              </p>
            )}
            {result.feedback.suggestions.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: '1.125rem', color: '#3f3f46' }}>
                {result.feedback.suggestions.map((suggestion) => (
                  <li key={suggestion}>{suggestion}</li>
                ))}
              </ul>
            )}
          </div>
        )}

      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
        }}
      >
        {result.empty
          ? ''
          : `Password strength ${result.strengthTitle}. ${
              result.valid ? 'Meets policy.' : 'Does not yet meet policy.'
            }`}
      </div>
    </div>
  );
}

export {
  createPasswordEngine,
  evaluatePassword,
  POLICY_PRESETS,
} from '@universal-password-engine/core';
export type {
  EvaluationContext,
  EvaluationResult,
  NormalizedPolicy,
  PasswordPolicy,
  PolicyPresetName,
} from '@universal-password-engine/core';
