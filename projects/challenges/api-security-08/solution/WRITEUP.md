# CORS for exactly two origins

## Root cause

Reflecting the request's `Origin` together with `Allow-Credentials: true` tells the browser that every site may read authenticated responses. A page on any domain could fetch the user's account data with their cookies. Suffix checks and allowing `null` add more ways in.

## Fix and rationale

The reference allows an exact set of HTTPS origins and returns no allow headers otherwise, so the browser blocks cross-origin reads. `Vary: Origin` stops a shared cache from serving one origin's CORS answer to another. Note that CORS only controls reading responses: state-changing requests still need CSRF protection and `SameSite` cookies.

## Regression checks

The lab tries an attacker origin, a look-alike suffix, `null`, the HTTP version of the app, and an arbitrary subdomain (none granted), then checks both real origins and the `Vary` header.
