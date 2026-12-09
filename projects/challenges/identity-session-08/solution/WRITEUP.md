# Codes go only to registered callbacks

## Root cause

A prefix check accepts anything appended to a registered URI: extra path segments that climb into an open redirect, or a suffix such as `callbackevil`. Registrations without a path would also match hosts the company does not own (`app.lab.test.attacker.example`). Whoever receives the authorization code can exchange it (or, without PKCE, use it directly), so a loose redirect check is account takeover.

## Fix and rationale

The reference compares the full string with the registered list, as the OAuth 2.0 Security Best Current Practice (RFC 9700) requires. The only flexibility is the RFC 8252 loopback rule for native apps: any port on `127.0.0.1` with the registered path. Client IDs are looked up as own properties. PKCE should be required for every client too.

## Regression checks

The lab tries a look-alike host, extra path segments, a userinfo trick, an HTTP downgrade, wrong loopback paths and hosts, and unknown client IDs (all refused), then the exact web callback and a CLI callback on a random port.
