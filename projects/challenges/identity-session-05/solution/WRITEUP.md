# CSRF tokens bound to the session

## Root cause

A naive double-submit cookie only proves that the request's header matches a cookie. Anyone who can set a cookie for the domain (a sibling subdomain, a man-in-the-middle on HTTP, a cookie-tossing bug) chooses both values, and the check passes. The method check also ignored lower-case methods.

## Fix and rationale

The reference derives the token from the session ID with an HMAC, so it cannot be forged without the server secret and cannot be reused across sessions. State-changing methods require it in a header, compared in constant time, and a present `Origin` must be the app's own. `SameSite=Lax` or `Strict` session cookies add another layer. OWASP calls this the signed double-submit or synchronizer token pattern.

## Regression checks

The lab tries a missing token, a planted cookie with a matching header, another session's token, a foreign `Origin` and a lower-case method (all refused), then the app's own requests and safe methods (allowed).
