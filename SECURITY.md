# CompuSAT Security Model

CompuSAT is a static, local-first study application. This document describes the protections implemented in the client and the boundaries that a static site cannot cross.

## What is protected

- Passwords are never stored in plain text.
- Password verification uses Web Crypto PBKDF2-SHA256 with a random 16-byte per-user salt and 210,000 iterations.
- Password verifiers and salts are stored in IndexedDB, separate from ordinary study data.
- Session identifiers are generated with `crypto.getRandomValues` and exist only in `sessionStorage`.
- Repeated failed sign-in attempts receive a progressive delay after five failures.
- `localStorage` contains only the public profile name/email, theme/accessibility preferences, study progress, and (when the user enables AI features) the AI provider configuration and API key. The API key is stored locally in plain text, never sent anywhere except the selected provider endpoint over HTTPS, and can be cleared from the Profile view.
- User-provided text is inserted with `textContent` and DOM APIs. The app does not render user-controlled strings with `innerHTML`.
- JSON imports are limited to 2 MB, parsed as data, validated against an explicit schema (including nested roadmaps, mock results/progress, mistakes, vocabulary, quiz, score history, and active days), rejected on unknown fields, and constrained by type/range/length before anything is written to `localStorage`.
- The HTML includes a strict CSP meta policy: same-origin scripts, styles, images, and fonts; network connections limited to same-origin plus the configured Gemini/OpenAI API endpoints; no inline scripts; no `eval`; no objects; no base URI.
- `index.html` and `styleguide.html` carry `robots: noindex, nofollow` meta tags so the pages are not indexed even when deployed as plain static files without the Vite build step.
- The application has no third-party scripts, fonts, analytics, CDNs, API keys, or embedded secrets.
- External calculator links open with `target="_blank"` and `rel="noopener noreferrer"`.
- Optional Google sign-in stays disabled until a Google OAuth Client ID is placed in the `google-oauth-client-id` meta tag. When configured, the button opens Google's OAuth screen in a popup, validates the returned ID token's issuer, audience, expiry, and email-verified claim, and stores only the local profile name/email.
- Authentication logic is isolated behind `CompuAuth.signUp`, `CompuAuth.logIn`, `CompuAuth.signInWithGoogle`, `CompuAuth.logOut`, and `CompuAuth.currentUser`.

## What is not covered

- A static site cannot provide server-enforced authentication. Anyone with full access to the device/browser profile can inspect or modify local data.
- A CSP delivered through a `<meta>` tag cannot express every directive available to an HTTP response header, and it does not protect content that appears before the tag.
- A static site cannot enforce HTTP headers, centralized rate limits, account recovery, email verification, audit logging, device revocation, or cross-device sessions.
- Local progressive delays discourage casual guessing but are not a substitute for server-side rate limiting.
- Local data (including any saved AI API key) is not encrypted at rest beyond browser/platform storage protections.
- The local session flag lives in `sessionStorage`/`localStorage` and can be edited by anyone with access to the browser profile; authentication is a local profile convenience, not a server-verified boundary.
- Google ID tokens are decoded in the browser and their basic claims are checked, but their cryptographic signature is not verified by a backend. If Google sign-in becomes a real trust boundary, verify the ID token server-side before issuing a session.
- The configured Google OAuth redirect URI must match the deployed origin/path exactly in Google Cloud Console (for example `https://compusat-main.vercel.app/`).
- Clearing site data removes the profile and study history. There is no remote recovery.
- This implementation must not be used to store sensitive real-world student records on a server without a proper backend security review.

## Deployment checklist

Before production deployment:

1. Serve the site over HTTPS only.
2. Send the CSP as a real HTTP response header. Keep `default-src 'self'`, prohibit inline/evaluated scripts, and tighten directives for the final host.
3. Add `Strict-Transport-Security` (HSTS) with an appropriate long lifetime after HTTPS is confirmed.
4. Add `X-Content-Type-Options: nosniff`.
5. Add a strict `Referrer-Policy` such as `no-referrer` or `strict-origin-when-cross-origin`.
6. Add frame protection using CSP `frame-ancestors 'none'`.
7. Confirm MIME types for JavaScript, CSS, JSON, SVG, and image assets.
8. Keep source maps and debug output out of the public production bundle when they are not needed.
9. If real user data or cross-device accounts are introduced, move authentication and records to a trusted backend.
10. Enforce row-level security/ownership checks on every server-side table or collection.
11. Add server-side rate limiting, secure session cookies, CSRF protections where applicable, account recovery, audit logs, and abuse monitoring.
12. Re-run dependency, CSP, accessibility, and penetration checks before each release.
