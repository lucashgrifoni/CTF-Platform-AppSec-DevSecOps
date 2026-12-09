# A transfer only the bank's own form can make

## Root cause

The handler changed state on GET and accepted a method override in the parameters, so a link or image on any page triggered a transfer with the victim's cookies. Even for POST, nothing tied the request to the bank's own form.

## Fix and rationale

The reference accepts only POST, requires a same-site `Origin` (or `Referer` as a fallback), requires the session's CSRF token in the form body compared in constant time, and validates the amount. `SameSite=Lax` cookies already stop cross-site POSTs in modern browsers. The token and origin checks keep protection where cookies or browsers do not cooperate. Critical actions may add re-authentication as well.

## Regression checks

The lab tries a GET link, a method override, a cross-site form, a missing token, missing origin headers and bad amounts (no money moves), then the bank's own form and a Referer-only browser.
