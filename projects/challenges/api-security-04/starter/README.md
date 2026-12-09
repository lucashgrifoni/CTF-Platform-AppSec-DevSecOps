# Tokens that expire and cannot be shortened

Partners call the lab API with tokens `<userId>.<expiresAtMs>.<signature>`, where the signature is an HMAC-SHA256 of the first two parts in hex. `authenticate(secret, req, now)` in `tokens.cjs` returns the user ID or `null`. A pentest found that:

- expired tokens still work;
- a token with an empty or truncated signature passes, because the check uses `startsWith`;
- tokens are also accepted from `?token=` in the URL, so they leak into access logs.

Edit `authenticate` so it accepts a token only from `Authorization: Bearer ...`, only in the exact three-part format with a 64-character hex signature, compares the signature in constant time, and rejects tokens whose expiry is not after `now`. Valid tokens keep working; `issueToken` stays as it is.

Validate your workspace with `ctf challenge validate api-security-04`.
