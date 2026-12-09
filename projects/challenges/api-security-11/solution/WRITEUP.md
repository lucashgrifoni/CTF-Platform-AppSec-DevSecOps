# Headers that keep API data where it belongs

## Root cause

Without `Cache-Control`, browsers and intermediaries may store responses heuristically, so personal data stayed on disk and was shown to the next user. Missing `nosniff` and CSP let a JSON response be interpreted as HTML in some situations, and `X-Powered-By` advertised exactly which framework version to target.

## Fix and rationale

The reference sets `no-store` on everything except explicitly public, unauthenticated routes, declares the content type with `nosniff`, adds a deny-all CSP (an API response never needs to run script or be framed), HSTS and a restrictive referrer and resource policy, and removes the version banner. These follow the OWASP REST Security Cheat Sheet.

## Regression checks

The lab checks caching on an authenticated route and on an authenticated route wrongly marked public, content sniffing, CSP, the version banner and HSTS, then that the public catalog remains cacheable.
