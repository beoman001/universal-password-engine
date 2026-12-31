# Changelog

All notable changes to Universal Password Engine will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-31

### Added
- `@universal-password-engine/core`: Zero-network, zero-storage local password evaluation engine backed by `@zxcvbn-ts/core` v4 (`ZxcvbnFactory`) with sanitized, password-free diagnostics.
- Server-side validation library helpers (`validatePasswordOnServer`, `createServerPolicyValidator`, `sanitizeEvaluationForLog`) and Node.js `scrypt` reference example (`examples/server-validation/node-registration.ts`).
- DoS protection (`MAX_PATTERN_SCAN_LENGTH = 512`), control-character rejection, extended common-password prefix/suffix detection, and automatic clearing of `zxcvbn-ts` `cachedUserInputs` across calls.
- CodeQL security workflow (`.github/workflows/codeql.yml`) and Dependabot config (`.github/dependabot.yml`).
- Policy presets: `BASIC`, `STANDARD`, `ADVANCED`, and `SMART` (Smart Mode).
- Configurable policy rules: length bounds, uppercase/lowercase/number/special requirements, space handling, custom allowed/forbidden characters, common password detection, predictable pattern detection, repeated & sequential character detection, dictionary weakness checks, passphrase support, custom banned words, and acceptance thresholds.
- `universal-password-engine` (JavaScript SDK): Drop-in form attachment, duplicate-attachment guard, live strength meter, requirements checklist, submit prevention, theme customization, and ESM/CJS/IIFE bundles.
- `@universal-password-engine/web-component`: Accessible `<upe-password-field>` custom element with Shadow DOM, CSP `nonce` attribute support, `disconnectedCallback` cleanup, CSS custom properties, password-manager compatibility, and form participation (`ElementInternals` with feature detection).
- `@universal-password-engine/react`: `usePasswordEvaluation` hook (stable callback ref, memoized context) and `<PasswordField>` component (controlled + uncontrolled modes).
- `@universal-password-engine/vue`: `usePasswordEvaluation` composable and `<UpePasswordField>` component.
- WordPress plugin (`plugins/wordpress`): Admin settings page, policy configuration, shortcode `[universal_password_field]`, conditional asset enqueuing (eliminates redundant double-loading), Unicode space & null-byte server-side reset guard, zero external calls, local bundled engine, and ZIP packager.
- Demo web app (`apps/demo`, code-split into `zxcvbn-dictionaries` and `vendor-ui` chunks) and Documentation portal (`apps/documentation`) built with React, TypeScript, Tailwind CSS, and Lucide icons.
- Threat model, CSP recommendations, audit checklist, and automated privacy/security test suite (`tests/audit-security.test.tsx`).
