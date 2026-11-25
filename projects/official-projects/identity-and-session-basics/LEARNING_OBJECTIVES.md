# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Cookies: flags and scope (`identity-session-01`)

- Apply HttpOnly/SameSite/Secure
- Avoid excessive scope

### Session fixation: session renewal (`identity-session-02`)

- Identify fixation
- Apply rotate session id at login

### Predictable password reset token (Hunt + Fix) (`identity-session-13`)

- Explain why a hash of public values is not a secret token
- Issue reset tokens from a secure random source, store only their digest, and make them expire and work once

### Constant-time token comparison (`identity-session-14`)

- Normalize both API keys to fixed-length digests before comparison.
- Verify use of a timing-safe primitive with deterministic probes for equal, unequal and different-length keys.

### Migrating MD5 password hashes without locking users out (`identity-session-15`)

- Store new passwords as salted scrypt records with explicit derivation parameters.
- Upgrade a legacy MD5 record only after successful verification and preserve subsequent logins.

## Concept cards

### JWT: alg and claims validation (`identity-session-03`)

- Validate alg/iss/aud/exp
- Avoid key confusion

### Logout and revocation (refresh tokens) (`identity-session-04`)

- Define revocation
- Avoid zombie sessions

### CSRF + session: double submit vs tokens (`identity-session-05`)

- Choose strategy
- Apply robust validation

### MFA: enforcement and secure fallback (`identity-session-06`)

- Define enforcement
- Avoid bypass via weak recovery

### Password policy and rate limits (`identity-session-07`)

- Apply rate limiting
- Avoid credential stuffing

### OAuth: redirect_uri allowlist (`identity-session-08`)

- Avoid open redirect in OAuth
- Apply allowlist and state

### JWT storage: avoid localStorage (`identity-session-09`)

- Choose secure storage
- Mitigate XSS/session theft

### Authentication audit trail (`identity-session-10`)

- Log key events
- Reduce PII and false positives

### Device/session management (`identity-session-11`)

- List and revoke sessions
- Protect management endpoints

### SSO misconfig: claims mapping (`identity-session-12`)

- Avoid privilege escalation
- Validate mapping and defaults
