## Summary
Describe your changes and the motivation behind them.

## Related Issue(s)
Closes #

## Privacy & Security Checklist
- [ ] Zero network requests (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource`) added to password evaluation code.
- [ ] Zero writes to `localStorage`, `sessionStorage`, `indexedDB`, or cookies with password data.
- [ ] Zero `console.*` logging or error echoes containing raw passwords or matched substrings.
- [ ] Reuses `@universal-password-engine/core` without duplicating evaluation logic.
- [ ] Accessibility targets WCAG 2.2 AA (labels, ARIA announcements, contrast, reduced motion).

## Verification
- [ ] `pnpm run typecheck` passed
- [ ] `pnpm run lint` passed
- [ ] `pnpm run test` passed
- [ ] `pnpm run build` passed
- [ ] Documentation updated where behavior changed
