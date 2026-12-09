# Logout means logged out

## Root cause

Logout only checked that the token existed. Refresh tokens were never invalidated, so every copy (a stolen cookie, a token in a backup) kept working, and there was no way to end a session.

## Fix and rationale

The reference groups tokens into a family per login. Refreshing spends the old refresh token and retires the old access token. A second use of a spent token is reuse, so the family is revoked: either the attacker or the user loses access, and the next login is the signal. Logout revokes the family. This follows the refresh token rotation and reuse detection guidance in the OAuth 2.0 Security Best Current Practice (RFC 9700).

## Regression checks

The lab checks one-time refresh tokens, reuse revocation, logout of refresh and access tokens, and logout after rotation, then normal rotation and an independent second device.
