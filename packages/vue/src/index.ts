import {
  computed,
  defineComponent,
  h,
  ref,
  toValue,
  watch,
  type MaybeRefOrGetter,
  type PropType,
} from 'vue';
import {
  createPasswordEngine,
  evaluatePassword,
  POLICY_PRESETS,
  type EvaluationContext,
  type EvaluationResult,
  type NormalizedPolicy,
  type PasswordPolicy,
  type PolicyPresetName,
} from '@universal-password-engine/core';

export interface UsePasswordEvaluationOptions {
  policy?: MaybeRefOrGetter<PasswordPolicy | PolicyPresetName | undefined>;
  context?: MaybeRefOrGetter<EvaluationContext | undefined>;
  onEvaluate?: (result: EvaluationResult) => void;
}

/**
 * Vue 3 composable that evaluates passwords locally using @universal-password-engine/core.
 * Never retains, logs, or transmits passwords.
 */
export function usePasswordEvaluation(
  password: MaybeRefOrGetter<string>,
  options: UsePasswordEvaluationOptions = {}
) {
  const engine = computed(() => createPasswordEngine(toValue(options.policy)));
  const policy = computed<NormalizedPolicy>(() => engine.value.getPolicy());
  const result = computed<EvaluationResult>(() =>
    engine.value.evaluate(toValue(password) ?? '', toValue(options.context))
  );
  const isValid = computed<boolean>(() => result.value.valid);

  if (options.onEvaluate) {
    watch(
      result,
      (val) => {
        options.onEvaluate?.(val);
      },
      { immediate: true }
    );
  }

  return { result, policy, isValid };
}

const TIER_COLORS: Record<EvaluationResult['strengthLabel'], string> = {
  'very-weak': '#dc2626',
  weak: '#ea580c',
  fair: '#ca8a04',
  strong: '#0d9488',
  'very-strong': '#059669',
};

let vueFieldCounter = 0;

/**
 * Accessible Vue 3 password field component powered by @universal-password-engine/core.
 */
export const UpePasswordField = defineComponent({
  name: 'UpePasswordField',
  props: {
    modelValue: { type: String, required: true },
    policy: {
      type: [Object, String] as PropType<PasswordPolicy | PolicyPresetName>,
      default: 'STANDARD',
    },
    label: { type: String, default: 'Password' },
    name: { type: String, default: 'password' },
    id: { type: String, default: undefined },
    placeholder: { type: String, default: 'Enter a strong password' },
    autocomplete: { type: String, default: 'new-password' },
    required: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    showToggle: { type: Boolean, default: true },
    showRequirements: { type: Boolean, default: true },
    showSuggestions: { type: Boolean, default: true },
    showPrivacyBadge: { type: Boolean, default: true },
  },
  emits: ['update:modelValue', 'evaluate', 'validity-change'],
  setup(props, { emit }) {
    const fallbackId = `upe-vue-${(vueFieldCounter += 1)}`;
    const inputId = computed(() => props.id ?? fallbackId);
    const strengthId = computed(() => `${inputId.value}-strength`);
    const requirementsId = computed(() => `${inputId.value}-requirements`);
    const visible = ref(false);

    const { result } = usePasswordEvaluation(() => props.modelValue, {
      policy: () => props.policy,
      onEvaluate: (res) => {
        emit('evaluate', res);
      },
    });

    watch(
      () => result.value.valid,
      (valid) => {
        emit('validity-change', valid);
      }
    );

    return () => {
      const res = result.value;
      const describedBy = props.showRequirements
        ? `${strengthId.value} ${requirementsId.value}`
        : strengthId.value;

      return h('div', { 'data-upe-vue': 'true' }, [
        h(
          'div',
          {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.375rem',
            },
          },
          [
            h(
              'label',
              { for: inputId.value, style: { fontWeight: '600', fontSize: '0.875rem' } },
              props.label
            ),
            props.showPrivacyBadge
              ? h('span', { style: { fontSize: '0.75rem', color: '#52525b' } }, 'Evaluated locally')
              : null,
          ]
        ),
        h('div', { style: { position: 'relative', display: 'flex', alignItems: 'center' } }, [
          h('input', {
            id: inputId.value,
            name: props.name,
            type: visible.value ? 'text' : 'password',
            value: props.modelValue,
            placeholder: props.placeholder,
            autocomplete: props.autocomplete,
            required: props.required,
            disabled: props.disabled,
            'aria-invalid': res.empty ? undefined : String(!res.valid),
            'aria-describedby': describedBy,
            style: {
              width: '100%',
              padding: '0.625rem 3.5rem 0.625rem 0.875rem',
              borderRadius: '0.5rem',
              border: `1px solid ${!res.empty && !res.valid ? '#dc2626' : '#d4d4d8'}`,
              fontSize: '0.9375rem',
            },
            onInput: (e: Event) => {
              const target = e.target as HTMLInputElement;
              emit('update:modelValue', target.value);
            },
          }),
          props.showToggle
            ? h(
                'button',
                {
                  type: 'button',
                  'aria-label': visible.value ? 'Hide password' : 'Show password',
                  'aria-pressed': String(visible.value),
                  style: {
                    position: 'absolute',
                    right: '0.5rem',
                    background: 'transparent',
                    border: 'none',
                    padding: '0.25rem 0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                  },
                  onClick: () => {
                    visible.value = !visible.value;
                  },
                },
                visible.value ? 'Hide' : 'Show'
              )
            : null,
        ]),
        h(
          'div',
          {
            id: strengthId.value,
            style: { marginTop: '0.5rem', fontSize: '0.8125rem', fontWeight: '600' },
          },
          res.empty
            ? 'Strength: waiting for input'
            : `Strength: ${res.strengthTitle} (${res.valid ? 'meets policy' : 'needs improvement'})`
        ),
        h(
          'div',
          {
            'aria-hidden': 'true',
            style: {
              display: 'grid',
              gridTemplateColumns: 'repeat(5, 1fr)',
              gap: '0.25rem',
              height: '0.375rem',
              marginTop: '0.375rem',
            },
          },
          [0, 1, 2, 3, 4].map((idx) =>
            h('div', {
              key: idx,
              style: {
                borderRadius: '9999px',
                backgroundColor: idx < res.meterLevel ? TIER_COLORS[res.strengthLabel] : '#e4e4e7',
              },
            })
          )
        ),
        props.showRequirements
          ? h(
              'ul',
              {
                id: requirementsId.value,
                'aria-label': 'Password requirements',
                style: {
                  listStyle: 'none',
                  padding: '0',
                  margin: '0.625rem 0 0',
                  display: 'grid',
                  gap: '0.25rem',
                  fontSize: '0.8125rem',
                },
              },
              res.rules.map((rule) =>
                h(
                  'li',
                  {
                    key: rule.id,
                    'data-passed': String(rule.passed),
                    style: {
                      display: 'flex',
                      gap: '0.4rem',
                      color: rule.passed ? '#047857' : '#52525b',
                    },
                  },
                  [
                    h('span', { 'aria-hidden': 'true', style: { width: '1rem', fontWeight: '700' } }, rule.passed ? '✓' : rule.required ? '✗' : '•'),
                    h('span', rule.label),
                  ]
                )
              )
            )
          : null,
        props.showSuggestions &&
        !res.empty &&
        (res.feedback.warning || res.feedback.suggestions.length > 0)
          ? h(
              'div',
              {
                style: {
                  marginTop: '0.625rem',
                  padding: '0.625rem 0.75rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #e4e4e7',
                  fontSize: '0.8125rem',
                },
              },
              [
                res.feedback.warning
                  ? h(
                      'p',
                      { style: { margin: '0 0 0.25rem', fontWeight: '600', color: '#b91c1c' } },
                      res.feedback.warning
                    )
                  : null,
                res.feedback.suggestions.length > 0
                  ? h(
                      'ul',
                      { style: { margin: '0', paddingLeft: '1.125rem' } },
                      res.feedback.suggestions.map((s) => h('li', { key: s }, s))
                    )
                  : null,
              ]
            )
          : null,
        h(
          'div',
          {
            'aria-live': 'polite',
            'aria-atomic': 'true',
            style: {
              position: 'absolute',
              width: '1px',
              height: '1px',
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
            },
          },
          res.empty
            ? ''
            : `Password strength ${res.strengthTitle}. ${
                res.valid ? 'Meets policy.' : 'Does not yet meet policy.'
              }`
        ),
      ]);
    };
  },
});

export { createPasswordEngine, evaluatePassword, POLICY_PRESETS };
export type { EvaluationContext, EvaluationResult, NormalizedPolicy, PasswordPolicy, PolicyPresetName };
