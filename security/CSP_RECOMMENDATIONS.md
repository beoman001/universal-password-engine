# Content Security Policy (CSP) & SRI Recommendations

Universal Password Engine makes **zero** external network requests, so you can safely lock down `connect-src`, `img-src`, and `script-src` on pages using it.

## Recommended Baseline CSP

```http
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'nonce-{RANDOM_NONCE}';
  style-src 'self' 'nonce-{RANDOM_NONCE}';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self';
  form-action 'self';
  frame-ancestors 'none';
  base-uri 'self';
  object-src 'none';
```

### Notes for Specific Integrations

- **JavaScript SDK (`@beoman001/javascript-sdk`)**: Works with strict `connect-src 'none'` on standalone evaluation pages. When using custom inline styles injected by default UI helpers, pass a CSP `nonce` or provide your own external stylesheet with `injectStyles: false`.
- **Web Component (`<upe-password-field>`)**: Uses Shadow DOM with CSS custom properties (`--upe-*`). To comply with strict `style-src` without `'unsafe-inline'`, you can style via adopted stylesheets or pass a `nonce` where supported.
- **WordPress Plugin**: Ships its JS and CSS locally in `plugins/wordpress/assets/` with zero CDN dependencies. Avoid placing third-party analytics or ad scripts on account registration or password-reset screens.

## Subresource Integrity (SRI)

If you ever host a built bundle on a static CDN, generate and enforce an SRI hash:

```bash
openssl dgst -sha384 -binary dist/index.global.js | openssl base64 -A
```

```html
<script
  src="https://your-cdn.example.com/upe/1.0.0/index.global.js"
  integrity="sha384-REPLACE_WITH_REAL_HASH"
  crossorigin="anonymous"
></script>
```

## Referrer & Logging Hygiene

- Always set `Referrer-Policy: strict-origin-when-cross-origin` or `no-referrer` on auth pages.
- Always submit password forms with `method="POST"` over HTTPS, never `GET` (to avoid passwords appearing in URLs, history, or proxy logs).
- Disable session-replay recording on password inputs (e.g., `data-private` / masking attributes required by your host RUM tool).
