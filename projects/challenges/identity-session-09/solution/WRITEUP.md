# Keep the session out of reach of scripts

## Root cause

A token in `localStorage` or in a response the page can read is available to any script running on the page, so a single XSS steals sessions and can send them anywhere. The cookie lacked `HttpOnly`, `Secure` and `SameSite`, so it was readable by scripts, sent over HTTP and attached to cross-site requests.

## Fix and rationale

The reference sends the session only in a `__Host-session` cookie with `Secure`, `HttpOnly`, `SameSite=Strict`, `Path=/`, no `Domain` and a short lifetime, and removes the token from the body. XSS is still serious (it can act as the user while the page is open), but it can no longer take the session away. CSRF protection still applies to state-changing requests.

## Regression checks

The lab checks the body, each cookie attribute, the `__Host-` prefix and the expiry, then that the login still returns the profile and sets the session.
