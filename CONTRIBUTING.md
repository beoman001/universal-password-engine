# Contributing to Universal Password Engine

Thank you for considering contributing to **Universal Password Engine (UPE)**!

## Core Principles

1. **Privacy First**: No pull request may introduce network calls, analytics, storage writes (`localStorage`, `sessionStorage`, `cookies`, `indexedDB`), console logging of password data, or retention of raw password strings beyond the immediate evaluation call.
2. **Single Shared Core**: All integrations (JavaScript SDK, Web Component, React, Vue, WordPress) must reuse `@universal-password-engine/core` rather than duplicating password evaluation logic.
3. **Accessibility**: All UI components must target WCAG 2.2 AA (keyboard navigation, ARIA live announcements, labels, contrast, non-color-only indicators, reduced motion).
4. **Honest Security**: Do not claim scientific precision for strength scores, and never imply client-side validation replaces server-side policy enforcement or password hashing.

## Development Setup

```bash
# Requires Node.js >= 20 and pnpm >= 10
pnpm install
pnpm run build
pnpm run typecheck
pnpm run lint
pnpm run test
```

## Making Changes

1. Fork the repository and create a branch from `main`.
2. Make minimal, well-scoped changes with strict TypeScript types.
3. Add or update unit, integration, and privacy tests under `tests/`.
4. Verify:
   - `pnpm run typecheck`
   - `pnpm run lint`
   - `pnpm run test`
   - `pnpm run build`
5. Open a pull request describing the change, motivation, and test coverage.

## Security Issues

Please **do not** open public issues for security vulnerabilities. Follow [SECURITY.md](./SECURITY.md).
