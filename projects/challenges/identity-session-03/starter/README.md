# A JWT check that checks everything

The orders API accepts access tokens issued by `https://auth.lab.test` for the audience `orders-api`, signed with HS256. `verifyJwt(token, options)` in `jwt.cjs` returns the claims or `null`. It trusts the token's own `alg` header (so `alg: none` skips the signature) and never looks at the claims.

Edit `jwt.cjs` so a token is accepted only when:

- it has three base64url parts, its header says `alg: "HS256"`, and the signature matches in constant time;
- `exp` is present and not in the past, and `nbf` (if present) is not in the future, both with 60 seconds of leeway;
- `iss` equals `options.issuer` and `aud` (a string or a list) contains `options.audience`;
- `sub` is a non-empty string.

`options.now` is in seconds. Do not add a JWT library: the point is to see what one must check.

Validate your workspace with `ctf challenge validate identity-session-03`.
