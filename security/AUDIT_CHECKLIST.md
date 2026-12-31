# Security & Independent Audit Checklist

Use this checklist before tagging a public release or deploying UPE in sensitive environments.

## Privacy Verification
- [ ] Static ESLint rules pass with `no-console`, `no-restricted-globals` (network/storage), and `no-restricted-properties` enabled on `packages/core`.
- [ ] Automated privacy tests verify zero `fetch`, `XMLHttpRequest`, `sendBeacon`, `localStorage`, `sessionStorage`, `document.cookie`, and `console.*` calls during evaluation.
- [ ] Evaluation result objects never contain raw passwords or zxcvbn matched `token` substrings.
- [ ] Demo app never appends passwords to URL query strings, hash fragments, or browser history.

## Supply Chain & Dependencies
- [ ] `pnpm audit --audit-level=high` reports zero unmitigated high/critical advisories.
- [ ] `THIRD_PARTY_NOTICES.md` accurately lists all runtime dependency licenses (MIT/ISC compatible).
- [ ] `pnpm-lock.yaml` is committed and used with `--frozen-lockfile` in CI.
- [ ] WordPress plugin bundles local JS/CSS only — no external CDNs or phone-home APIs.

## Code & UI Security
- [ ] No `innerHTML`, `dangerouslySetInnerHTML`, or `v-html` used with user-controlled input.
- [ ] WordPress plugin validates capabilities (`manage_options`), nonces, sanitization callbacks, and output escaping (`esc_html`, `esc_attr`, `esc_js`).
- [ ] Custom policy regex inputs are validated and fail safely.
- [ ] Config objects are frozen internally after normalization.

## Documentation Honesty
- [ ] README, docs, and demo clearly distinguish between UPE's privacy guarantee and host website backend security.
- [ ] Server-side validation and password hashing (Argon2id/scrypt/bcrypt) are explicitly noted as host responsibilities.
- [ ] No "unhackable" or "scientifically exact percentage" claims appear anywhere in UI or docs.
- [ ] Any environment-unverified items (e.g., live WordPress runtime without PHP installed) are clearly documented.
