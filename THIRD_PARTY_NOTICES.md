# Third-Party Notices

Universal Password Engine's original source code is licensed under the MIT License.
The following third-party libraries are used for password-strength estimation and tooling:

## Runtime Dependencies

- **@zxcvbn-ts/core** — MIT License (https://github.com/zxcvbn-ts/zxcvbn)
- **@zxcvbn-ts/language-common** — MIT License (https://github.com/zxcvbn-ts/zxcvbn)
- **@zxcvbn-ts/language-en** — MIT License (https://github.com/zxcvbn-ts/zxcvbn)

## Demo / Documentation UI Dependencies

- **react**, **react-dom** — MIT License
- **lucide-react** — ISC License
- **tailwindcss** — MIT License
- **vue** — MIT License (optional peer / adapter package)

## Privacy Review Note

`@zxcvbn-ts/*` operates strictly in memory with zero network calls, zero storage APIs,
and zero telemetry. All raw match tokens returned internally by zxcvbn are stripped
by `@universal-password-engine/core` before returning any result object.
