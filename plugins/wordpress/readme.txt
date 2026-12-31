=== Universal Password Engine ===
Contributors: universal-password-engine
Tags: password, security, privacy, strength-meter, accessibility
Requires at least: 6.0
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 1.0.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Privacy-first, local-only password-quality evaluation powered by the bundled Universal Password Engine core.

== Description ==

Universal Password Engine (UPE) provides accessible, configurable password-quality feedback for WordPress forms and pages without transmitting passwords to any external service.

* Zero external API calls or CDN dependencies — engine and dictionary assets are bundled locally.
* Zero password collection, logging, or storage by the plugin provider.
* Admin settings page with policy presets (BASIC, STANDARD, ADVANCED, SMART).
* Shortcode support: `[universal_password_field label="Create password" preset="SMART" min_length="12"]`.
* Optional attachment to WordPress password reset forms (`#pass1`).
* Optional lightweight server-side length/space check on password reset.

== Security Disclaimer ==

Client-side feedback improves user experience and helps people pick stronger passwords, but client-side validation alone cannot prevent determined bypasses. Website owners remain responsible for backend security, HTTPS, MFA, rate limiting, and WordPress maintenance. WordPress handles password hashing natively via `wp_hash_password()`.

== Installation ==

1. Upload `universal-password-engine.zip` via Plugins -> Add New -> Upload Plugin.
2. Activate the plugin.
3. Configure your policy at Settings -> Password Engine.
4. Use `[universal_password_field]` in any page or post, or add the class `upe-attach` to a password `<input>`.

== Verification Status ==

Note: Automated packaging, JS asset bundling, and static PHP structure checks are included in this repository. Compatibility with every WordPress theme, page builder, or plugin setup has NOT been claimed; test in a staging WordPress environment with PHP 7.4–8.3 before deploying to production.

== Changelog ==

= 1.0.0 =
* Initial release.
