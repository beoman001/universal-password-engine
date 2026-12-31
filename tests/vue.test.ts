import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { ref } from 'vue';
import { UpePasswordField, usePasswordEvaluation } from '@universal-password-engine/vue';

describe('Vue integration', () => {
  it('evaluates passwords reactively via composable', () => {
    const pw = ref('12345');
    const { result, isValid } = usePasswordEvaluation(pw, { policy: 'SMART' });
    expect(isValid.value).toBe(false);
    expect(result.value.weaknessCodes).toContain('too_short');

    pw.value = 'cobalt lantern harbor maple';
    expect(isValid.value).toBe(true);
  });

  it('renders UpePasswordField and emits sanitized evaluation events', async () => {
    const wrapper = mount(UpePasswordField, {
      props: {
        modelValue: '',
        policy: 'SMART',
        label: 'Account password',
      },
    });

    expect(wrapper.find('label').text()).toBe('Account password');
    await wrapper.setProps({ modelValue: 'cobalt lantern harbor maple' });
    const events = wrapper.emitted('evaluate');
    expect(events && events.length).toBeGreaterThan(0);
    const lastPayload = events![events!.length - 1]![0] as { valid: boolean };
    expect(lastPayload.valid).toBe(true);
    expect(JSON.stringify(lastPayload)).not.toContain('cobalt lantern');
  });
});
