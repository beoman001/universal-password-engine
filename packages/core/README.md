# @universal-password-engine/core

Zero-network, privacy-first local password-quality evaluation core engine powering Universal Password Engine (UPE).

- Evaluates passwords strictly in memory using `@zxcvbn-ts/core` v4 (MIT) + deterministic policy rules.
- Strips all raw password strings and matched substrings from returned results.
- Includes `BASIC`, `STANDARD`, `ADVANCED`, and `SMART` (Smart Mode) presets.
- Includes backend validation helpers (`validatePasswordOnServer`, `createServerPolicyValidator`, `sanitizeEvaluationForLog`).

## Install

```bash
npm install @universal-password-engine/core@next
```

## Usage

```ts
import { createPasswordEngine } from '@universal-password-engine/core';

const engine = createPasswordEngine('SMART');
const result = engine.evaluate(candidatePassword);
console.log(result.valid, result.strengthTitle, result.privacy);
```

## Security Notice

Client-side evaluation improves UX only. Always validate password policies server-side over HTTPS and hash passwords with Argon2id, scrypt, or bcrypt.

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
