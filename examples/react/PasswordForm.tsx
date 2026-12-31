import { useState, type FormEvent } from 'react';
import { PasswordField, type EvaluationResult } from '@universal-password-engine/react';

export function ReactPasswordFormExample() {
  const [password, setPassword] = useState('');
  const [lastResult, setLastResult] = useState<EvaluationResult | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!lastResult?.valid) return;
    // Submit over HTTPS to your own backend endpoint, which must independently validate & hash with Argon2id/scrypt/bcrypt.
  };

  return (
    <form method="post" onSubmit={handleSubmit}>
      <PasswordField
        value={password}
        onChange={setPassword}
        policy={{ preset: 'STANDARD', minLength: 12 }}
        label="Create account password"
        onEvaluate={setLastResult}
      />
      <button type="submit" disabled={!lastResult?.valid}>
        Create Account
      </button>
    </form>
  );
}
