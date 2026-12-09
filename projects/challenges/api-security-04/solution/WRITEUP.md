# Tokens that expire and cannot be shortened

## Root cause

`expected.startsWith(signature)` accepts any prefix of the right signature, including the empty string, so `admin.<future>.` authenticated as admin. The expiry was never compared with the current time, and tokens were read from the URL, which leaks them to logs, proxies, browser history and `Referer` headers.

## Fix and rationale

The reference parses the exact format with one anchored regular expression, compares the full signature with `timingSafeEqual` after checking lengths, rejects expired tokens, and reads only the `Authorization` header. Signed tokens should also be short-lived and revocable (a key ID allows rotating the secret).

## Regression checks

The lab tries an expired token, truncated and empty signatures, a changed user, a token in the query string and extra parts (all rejected), then a valid token (accepted).
