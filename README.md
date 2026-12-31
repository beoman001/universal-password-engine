# Universal Password Engine (UPE)

> **One Engine. Every Website. Better Password Experiences.**

Universal Password Engine (UPE) is an open-source, privacy-first password-quality evaluation platform that allows virtually any website to integrate accessible, configurable password validation without independently building its own engine.

## Features

- **Single Shared Core (`@universal-password-engine/core`)** — deterministic local evaluation powered by `@zxcvbn-ts/core` (MIT) with sanitized, password-free diagnostics.
- **Zero-Network Privacy Architecture** — never sends passwords to servers, never stores them in databases/localStorage/sessionStorage/cookies, never logs them, and strips all matched substrings from results.
- **Policy Presets & Smart Mode** — `BASIC`, `STANDARD`, `ADVANCED`, and `SMART` (prioritizes length, unpredictability, and multi-word passphrases over forced symbol rules).
- **Configurable Rules** — min/max length, uppercase, lowercase, numbers, special chars, space allowance, allowed/forbidden character sets, common passwords, repeated characters, sequential/keyboard patterns, dictionary weakness, passphrase support, custom banned words, and acceptance thresholds.
- **Multi-Platform Integrations**:
  - **JavaScript SDK** (`universal-password-engine`)
  - **Web Component** (`@universal-password-engine/web-component` — `<upe-password-field>`)
  - **React** (`@universal-password-engine/react`)
  - **Vue 3** (`@universal-password-engine/vue`)
  - **WordPress Plugin** (`plugins/wordpress/` + distributable ZIP)
- **Accessibility** — targets WCAG 2.2 AA (keyboard navigation, ARIA live announcements, labels, non-color-only indicators, reduced-motion support).
- **Demo & Documentation Apps** — minimalist React + TypeScript + Tailwind CSS + Lucide apps with light/dark mode.

## Architecture

```text
universal-password-engine/
├── apps/
│   ├── demo/                 # Public interactive demo website
│   └── documentation/        # Standalone developer docs portal
├── packages/
│   ├── core/                 # @universal-password-engine/core (shared engine)
│   ├── javascript-sdk/       # universal-password-engine (drop-in SDK + IIFE bundle)
│   ├── web-component/        # @universal-password-engine/web-component (<upe-password-field>)
│   ├── react/                # @universal-password-engine/react
│   └── vue/                  # @universal-password-engine/vue
├── plugins/
│   └── wordpress/            # WordPress plugin + offline bundled engine + ZIP packager
├── examples/                 # Standalone HTML, Web Component, React, and Vue examples
├── security/                 # Threat model, CSP recommendations, audit checklist
├── tests/                    # Core, privacy, SDK, Web Component, React, Vue & WP tests
├── scripts/                  # Asset sync, WordPress ZIP packager, cleanup
├── .github/workflows/        # CI & Release workflows
├── LICENSE                   # MIT License
├── THIRD_PARTY_NOTICES.md    # Dependency license inventory
├── CONTRIBUTING.md
├── SECURITY.md
└── CHANGELOG.md
```

## Installation

```bash
# JavaScript SDK
npm install universal-password-engine

# Web Component
npm install @universal-password-engine/web-component

# React
npm install @universal-password-engine/react

# Vue 3
npm install @universal-password-engine/vue
```

## Quick Start

### Core Engine

```ts
import { createPasswordEngine } from '@universal-password-engine/core';

const engine = createPasswordEngine('SMART');
const result = engine.evaluate(candidatePassword);
// result NEVER contains the raw password or matched substrings
console.log(result.valid, result.strengthTitle, result.privacy);
```

### JavaScript SDK (Plain HTML / JS)

```ts
import { attachToInput } from 'universal-password-engine';

const handle = attachToInput('#password', {
  policy: { preset: 'STANDARD', minLength: 12 },
  preventSubmit: true,
  onEvaluate(result) {
    // Sanitized EvaluationResult only
  },
});
```

### Web Component

```html
<script src="packages/web-component/dist/index.global.js"></script>
<upe-password-field name="password" preset="SMART" min-length="12" required></upe-password-field>
```

### React

```tsx
import { useState } from 'react';
import { PasswordField } from '@universal-password-engine/react';

export function SignupField() {
  const [password, setPassword] = useState('');
  return <PasswordField value={password} onChange={setPassword} policy="SMART" />;
}
```

### Vue 3

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { UpePasswordField } from '@universal-password-engine/vue';
const password = ref('');
</script>

<template>
  <UpePasswordField v-model="password" policy="SMART" />
</template>
```

### WordPress Plugin

1. Run `pnpm run build` and `pnpm run package:wordpress` to generate `plugins/wordpress/dist/universal-password-engine.zip`.
2. In WordPress Admin go to **Plugins → Add New → Upload Plugin** and upload the ZIP.
3. Configure rules under **Settings → Password Engine**.
4. Insert `[universal_password_field label="Create password" preset="SMART" min_length="12"]` on any page or post, or add class `upe-attach` to an existing password input.

### Backend Server-Side Validation (Optional Helper)

Client-side evaluation is UX only. Run policy validation independently on **your own backend** before hashing with Argon2id, scrypt, or bcrypt — UPE never hosts an API or receives passwords:

```ts
import { createServerPolicyValidator, sanitizeEvaluationForLog } from '@universal-password-engine/core';

const validator = createServerPolicyValidator({ preset: 'SMART', minLength: 12 });
const check = validator.validate(rawPassword, { userInputs: [emailLocalPart] });

if (!check.accepted) {
  const safeLog = sanitizeEvaluationForLog(check.evaluation); // NO password or hints
  return { status: check.status, error: check.errorMessage, reasonCodes: check.reasonCodes };
}
// Hash immediately with Argon2id / scrypt and discard plaintext.
```

See [examples/server-validation/node-registration.ts](./examples/server-validation/node-registration.ts).

## Privacy Guarantee vs. Host Security

- **What UPE guarantees**: Raw passwords are evaluated transiently in browser memory with zero network capability, zero storage writes, zero analytics, and sanitized result objects containing no password substrings.
- **What integrating websites remain responsible for**: Server-side password validation, HTTPS/TLS, strict Content Security Policy (CSP), rate limiting, MFA, and modern password hashing (Argon2id, scrypt, or bcrypt).
- **Important**: Qualitative strength tiers are guidance derived from local pattern estimation, **not** scientifically exact security percentages. UPE never claims to be "unhackable."

See [SECURITY.md](./SECURITY.md) and [security/THREAT_MODEL.md](./security/THREAT_MODEL.md).

## Local Development Commands

Requires **Node.js >= 20** and **pnpm >= 10**.

```bash
cd universal-password-engine
pnpm install
pnpm run build               # Builds all packages, demo, docs, and syncs WP JS assets
pnpm run typecheck           # Type-checks all workspace packages and apps
pnpm run lint                # Runs ESLint including core privacy restrictions
pnpm run test                # Runs Vitest suite (core, privacy, SDK, WC, React, Vue, WP)
pnpm run package:wordpress   # Creates plugins/wordpress/dist/universal-password-engine.zip
pnpm run dev                 # Starts public demo app (http://localhost:5173)
pnpm run dev:docs            # Starts docs app (http://localhost:5174)
pnpm run audit:deps          # Runs dependency security audit
```

## Publishing to GitHub

```bash
cd universal-password-engine
git init
git add .
git commit -m "feat: initial Universal Password Engine v1.0.0"
git branch -M main
git remote add origin https://github.com/<your-org>/universal-password-engine.git
git push -u origin main
```

## Publishing to npm

1. Update package scope/names in each `packages/*/package.json` if publishing under your own npm org.
2. Authenticate with `npm login` (or configure `NPM_TOKEN` in GitHub Secrets for `.github/workflows/release.yml`).
3. Verify builds and tests pass, then publish with provenance:

```bash
pnpm --filter @universal-password-engine/core publish --access public --provenance
pnpm --filter universal-password-engine publish --access public --provenance
pnpm --filter @universal-password-engine/web-component publish --access public --provenance
pnpm --filter @universal-password-engine/react publish --access public --provenance
pnpm --filter @universal-password-engine/vue publish --access public --provenance
```

## Verification Notes

- WordPress plugin PHP syntax linting (`php -l`) and live WordPress runtime tests require PHP/WordPress (configured in `.github/workflows/ci.yml` for CI execution).

## Contributing & License

- Contributions welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md).
- Original project code is licensed under the [MIT License](./LICENSE).
- Third-party dependency licenses are listed in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
