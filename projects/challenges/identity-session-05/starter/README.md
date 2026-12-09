# CSRF tokens bound to the session

The lab web app protects state-changing requests with a double-submit cookie: `checkCsrf` in `csrf.cjs` accepts a request when the `csrf` cookie equals the `X-CSRF-Token` header. A test on `old-promo.lab.test` (a forgotten subdomain) showed the weakness: a sibling subdomain can set a cookie for the parent domain, so an attacker can choose both values.

Edit `csrf.cjs` so that:

- `issueCsrfToken(session, secret)` returns an HMAC-SHA256 of the session ID with `secret`, so a token only works for its own session;
- `checkCsrf(req, session, secret)` lets `GET`, `HEAD` and `OPTIONS` through, and for any other method (in any letter case) requires the header token to equal the session's token, compared in constant time;
- a request whose `Origin` header is present and is not `https://app.lab.test` is refused.

The cookie value no longer matters.

Validate your workspace with `ctf challenge validate identity-session-05`.
