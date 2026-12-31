# @beoman001/react

Accessible React hook (`usePasswordEvaluation`) and component (`<PasswordField>`) powered by `@beoman001/core`.

- Supports controlled (`value` + `onChange`) and uncontrolled (`defaultValue`) usage.
- Stable `onEvaluate` callback ref and memoized context.
- Zero network calls, zero password storage, sanitized diagnostics.

## Install

```bash
npm install @beoman001/react@next
```

## Usage

```tsx
import { useState } from 'react';
import { PasswordField } from '@beoman001/react';

export function SignupPassword() {
  const [password, setPassword] = useState('');
  return <PasswordField value={password} onChange={setPassword} policy="SMART" />;
}
```

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
