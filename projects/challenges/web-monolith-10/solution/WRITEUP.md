# A hardened baseline for every page

## Root cause

Without these headers the browser applies no extra protection: any injected script runs, any site can frame the page for clickjacking, a first visit over HTTP can be intercepted, responses can be sniffed into another type, and the version banner tells attackers what to target.

## Fix and rationale

The reference sets a strict CSP (own-origin scripts and styles, no inline script or eval, no plugins, no `<base>` changes, no framing), HSTS for a year, `nosniff`, a referrer policy that keeps full URLs on the site, a permissions policy and COOP, and drops the banner. A CSP is a second layer: it limits the damage of an XSS bug but does not replace output encoding. Rolling it out with `Content-Security-Policy-Report-Only` first shows what would break.

## Regression checks

The lab parses the CSP and checks script sources, plugins, `<base>`, framing, HSTS, sniffing, referrer and the banner, then that the page can still load its own assets.
