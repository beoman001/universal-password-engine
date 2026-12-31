# universal-password-engine

Drop-in, privacy-first JavaScript SDK for local password-quality evaluation across any HTML website.

Reuses `@universal-password-engine/core` with zero network requests, zero storage writes, and zero password logging.

## Install

```bash
npm install universal-password-engine@next
```

## Usage

```ts
import { attachToInput } from 'universal-password-engine';

const handle = attachToInput('#password', {
  policy: { preset: 'SMART', minLength: 12 },
  preventSubmit: true,
  onEvaluate(result) {
    // Sanitized result — NEVER contains the raw password
    return result.valid;
  },
});

// Clean up when unmounting
handle.destroy();
```

Includes ESM, CJS, TypeScript declarations, and a standalone browser global bundle (`universal-password-engine/browser`).

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
