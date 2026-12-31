# Security Policy

## Scope & Honest Guarantees

Universal Password Engine (UPE) is a **client-side, privacy-first password-quality evaluation library**.

### What UPE guarantees
- Raw passwords are evaluated strictly in browser memory by `@universal-password-engine/core`.
- The core engine makes **zero** network requests (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource`).
- The core engine writes **zero** data to `localStorage`, `sessionStorage`, `indexedDB`, or cookies.
- Evaluation results, feedback messages, and error strings **never** contain the raw password or matched password substrings.
- UPE ships without analytics or telemetry.

### What UPE does NOT guarantee
- UPE cannot protect against a compromised host website, malicious third-party scripts on the same origin, or compromised browser extensions with DOM access.
- UPE is **not** a substitute for server-side password validation, rate limiting, MFA, breach checking, TLS, or modern password hashing (Argon2id / scrypt / bcrypt).
- UPE cannot make any claim of being "unhackable."

Website owners remain fully responsible for securing their own backend, authentication endpoints, CSP headers, and dependency supply chain.

## Reporting a Vulnerability

If you discover a security vulnerability in Universal Password Engine:

1. **Do not** open a public GitHub issue or pull request.
2. Email `security@universal-password-engine.org` (replace with your maintainer address before publishing) or use GitHub Private Vulnerability Reporting on the repository.
3. Include:
   - Affected package(s) and version(s)
   - Minimal reproduction steps (never send real user passwords)
   - Potential impact assessment
   - Suggested remediation (if known)
4. Target response timeline:
   - Acknowledgement within 48 hours
   - Triage and severity assessment within 5 business days
   - Coordinated fix and advisory publication once patched

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.x     | Yes       |

## Additional Security Documentation

- [Threat Model](./security/THREAT_MODEL.md)
- [CSP & SRI Recommendations](./security/CSP_RECOMMENDATIONS.md)
- [Independent Audit Checklist](./security/AUDIT_CHECKLIST.md)
