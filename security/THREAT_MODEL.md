# Threat Model — Universal Password Engine

## 1. System Overview & Trust Boundaries

Universal Password Engine (UPE) runs **entirely inside the user's browser** within the host website's origin. It accepts a transient password string from an `<input type="password">` element (or caller memory), evaluates it deterministically against a policy using `@zxcvbn-ts/core` plus rule checks, and returns a sanitized `EvaluationResult` containing **no password material**.

**Primary assets:**
- The user's plaintext password during typing/evaluation.
- Integrity of the configured password policy.
- Integrity of the UPE library code and bundled dictionaries.

**Trust boundary:** The host page's JavaScript execution environment. Anything with unrestricted JS execution in the same origin can observe DOM input values and modify runtime behavior.

## 2. Threat Analysis

| Threat | Risk | Impact | UPE Mitigations | Remaining Host Responsibility |
| --- | --- | --- | --- | --- |
| **Malicious third-party scripts (same origin)** | High | Theft of plaintext password from `<input>` or monkey-patching UPE | UPE avoids exposing global raw password caches; core does not retain passwords on instances or expose a raw-password API over network. | Minimize third-party scripts, deploy strict CSP, isolate sensitive auth pages, avoid untrusted tag managers on login/signup forms. |
| **Supply-chain compromise (npm/CDN)** | High | Malicious code exfiltrating passwords | Minimal runtime dependency tree (`@zxcvbn-ts/*` only, MIT); bundled offline assets for WordPress; automated `pnpm audit`; pinned lockfile; release provenance recommended. | Pin exact versions, verify SRI hashes on CDN/static scripts, use lockfiles and CI audits, consider vendoring audited bundles. |
| **Browser extensions** | Medium | Extensions with page access can read password inputs | Outside library control; Shadow DOM reduces accidental selector scraping (does not stop privileged extensions). | Educate users; enforce MFA/passkeys on sensitive accounts. |
| **Cross-site scripting (XSS)** | High | Arbitrary JS executes in origin and reads passwords | All UI components render text via safe DOM APIs (`textContent`, React/Vue escaped interpolation, WordPress `esc_html`/`esc_attr`); zero `innerHTML` with untrusted input. | Encode all server-rendered content, enforce strict CSP (`script-src` nonces/hashes, no `unsafe-inline`). |
| **Dependency compromise** | High | Hidden network/storage calls inside transitive dependency | Only `@zxcvbn-ts/core`, `language-common`, and `language-en` in core runtime; ESLint rules forbid network/storage/console in `packages/core`; privacy tests monitor network/storage/console APIs. | Review upgrades, run `pnpm audit`, monitor security advisories, use Dependabot/Renovate. |
| **Accidental password logging** | High | Password written to console, Sentry, URL, or error message | Core ESLint bans `console.*`; `EvaluationResult` excludes raw password and zxcvbn matched `token` substrings; demo app uses `method="post"`/`preventDefault` and never writes passwords to URL or history. | Ensure host error trackers mask `<input type="password">` and never log form payloads or failed request bodies. |
| **Configuration tampering** | Medium | Attacker weakens client-side policy in DevTools or DOM | Config objects are validated and cloned (`Object.freeze` internally) upon engine creation; invalid thresholds fail safely with normalized bounds. | Treat client-side policy as UX guidance only; **always** validate and enforce policies server-side. |
| **Client-side validation bypass** | High | Attacker skips JS and submits weak password directly | UPE provides clear developer warnings in docs, README, and WordPress admin UI stating client-side checks are UX only. | Independently validate length, common passwords, and rules on the backend; hash with Argon2id/scrypt/bcrypt. |
| **ReDoS via custom character regex** | Medium | Malicious/poorly written custom regex stalls browser tab | Custom pattern strings are bounded and validated; core avoids nested backtracking in built-in detectors. | Avoid passing untrusted user input as `allowedCharacters`/`forbiddenCharacters` regex patterns. |

## 3. Data Flow Guarantee

```text
[User Password Input]
        |
        v (transient in-memory argument)
[evaluatePassword(password, policy)]
        |
        +-- Length & character class checks (boolean/count outputs only)
        +-- Repetition / sequence / common-list / passphrase checks
        +-- @zxcvbn-ts/core local estimator (matched tokens stripped!)
        |
        v
[Sanitized EvaluationResult]
  { valid, score, strengthLabel, rules, feedback, weaknessCodes, crackTimeLabel }
  (NO password, NO matched substrings, NO network, NO storage, NO console)
```

## 4. Independent Audit Recommendations

Before using UPE in high-assurance or regulated environments:
1. Commission an independent review of `@universal-password-engine/core` and all bundled third-party dictionaries.
2. Verify reproducible builds and publish npm provenance attestations (`--provenance`).
3. Audit the host application's server-side validation, password hashing, rate limiting, and session management independently.
4. Perform penetration testing of the host registration, password reset, and WordPress admin flows.
