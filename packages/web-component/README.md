# @universal-password-engine/web-component

Framework-independent accessible `<upe-password-field>` Web Component powered by `@universal-password-engine/core`.

- Shadow DOM with `delegatesFocus` and `ElementInternals` form participation.
- Zero network calls, zero password storage, sanitized `upe-evaluate` event detail.
- CSS custom properties (`--upe-*`), CSP `nonce` attribute support, light/dark themes, and reduced-motion support.

## Install

```bash
npm install @universal-password-engine/web-component@next
```

## Usage

```html
<upe-password-field name="password" label="Create password" preset="SMART" min-length="12" required></upe-password-field>
```

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
