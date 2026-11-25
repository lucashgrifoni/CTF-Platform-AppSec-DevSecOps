# A reset token is a password for one use

## Root cause

The token was `sha256(userId + ":" + second)` cut to 16 hex characters. Both inputs are public: the account id is visible, and the time of a reset request shows up in audit pages, email headers, or can simply be tried second by second around a known moment. Hashing does not add secrecy; anyone who knows the recipe recomputes the token. The service also accepted a token any number of times and forever. Together that is account takeover through a predictable reset token (CWE-330, CWE-640).

## Fix and rationale

The reference fix:

- draws each token from `crypto.randomBytes(32)` (256 bits from the operating system's secure generator), so nothing about the account or the time predicts it. `Math.random` is not a substitute: it is not designed to resist prediction;
- stores only a SHA-256 digest of the token with an expiry, so a leaked database does not leak live links;
- compares digests with `timingSafeEqual`, deletes the entry on success (one use) and on expiry (15 minutes).

## Keeping it fixed

- Keep regression cases for two requests in the same second, reuse, expiry and cross-account tokens, plus the legitimate "opened a few minutes later" case.
- Invalidate pending links when the password changes by any route, and notify the account owner when a reset completes.
- Rate-limit reset requests and link attempts per account and per client.
