# JWT: alg and claims validation

Objective: validate JWTs with the correct algorithm and required claims.

## Reference code (lab target)

- Related target project: `projects/lab-targets/jwt-payload-trust-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Signature/algorithm validation.
- Verification of `iss`, `aud`, and `exp`.
- Hardening against key/alg confusion.
