# @beoman001/javascript-sdk

Drop-in, privacy-first JavaScript SDK for local password-quality evaluation across any HTML website.

Reuses `@beoman001/core` with zero network requests, zero storage writes, and zero password logging.

## Install

```bash
npm install @beoman001/javascript-sdk@next
```

## Usage

```ts
import { attachToInput } from '@beoman001/javascript-sdk';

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

Includes ESM, CJS, TypeScript declarations, and a standalone browser global bundle (`@beoman001/javascript-sdk/browser`).

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
