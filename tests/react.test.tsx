import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { PasswordField } from '@universal-password-engine/react';

function ControlledWrapper({ onEvaluate }: { onEvaluate?: (valid: boolean) => void }) {
  const [value, setValue] = useState('');
  return (
    <PasswordField
      value={value}
      onChange={setValue}
      policy="SMART"
      label="Create password"
      onEvaluate={(res) => onEvaluate?.(res.valid)}
    />
  );
}

describe('React integration', () => {
  it('evaluates input live, toggles visibility, and notifies callback', () => {
    const onEvaluate = vi.fn();
    render(<ControlledWrapper onEvaluate={onEvaluate} />);

    const input = screen.getByLabelText('Create password') as HTMLInputElement;
    expect(input.type).toBe('password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input.type).toBe('text');

    fireEvent.change(input, { target: { value: 'password123' } });
    expect(input.getAttribute('aria-invalid')).toBe('true');

    fireEvent.change(input, { target: { value: 'velvet lantern harbor spruce' } });
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(onEvaluate).toHaveBeenLastCalledWith(true);
  });
});
