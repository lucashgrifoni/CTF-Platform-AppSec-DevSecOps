# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Session cookies use `HttpOnly`, `Secure` and an explicit `SameSite`, with the narrowest path and domain.
- [ ] The session identifier is renewed on login and on privilege change; logout invalidates it on the server.
- [ ] Tokens and reset codes come from a cryptographically secure random source with enough length.
- [ ] Secret comparisons use a constant-time function on values of fixed length.
- [ ] JWTs are verified with a fixed algorithm, and issuer, audience and expiry are checked.
- [ ] Passwords are stored with a slow, salted hash; legacy hashes are upgraded at the next successful login.
- [ ] Login, reset and MFA endpoints are rate-limited, and authentication events are logged.
