# A JWT check that checks everything

## Root cause

The verifier let the token choose its algorithm, so `alg: none` with an empty signature was accepted as any user, including `admin`. It also ignored `exp`, `iss` and `aud`, so expired tokens and tokens minted by or for another service worked.

## Fix and rationale

The reference pins HS256, compares the signature in constant time, and validates `exp` (required), `nbf`, `iss`, `aud` and `sub`, with a small leeway for clock skew. Libraries such as `jose` do the same when given an explicit `algorithms` list, issuer and audience. The bug is almost always in what the caller forgets to pass.

## Regression checks

The lab tries `alg: none`, an expired token, a token without `exp`, another audience, another issuer, another key and a future `nbf` (all rejected), then valid tokens with clock skew and an audience list.
