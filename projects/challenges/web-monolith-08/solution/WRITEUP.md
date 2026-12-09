# After login, stay on the app

## Root cause

`startsWith("/")` accepts `//attacker.example`, which browsers read as a protocol-relative URL to another host, and `/\attacker.example` (browsers treat `\` as `/`). `startsWith("https://app.lab.test")` accepts `app.lab.test.attacker.example` and `app.lab.test@attacker.example`. The login page lent its trust to the attacker's site.

## Fix and rationale

The reference accepts only single-slash paths without control characters or backslashes, parses them against the app's origin as a browser would, checks the origin is unchanged and returns only the path, query and fragment. An allowlist of known destinations, or an opaque ID that maps to a path, is stricter still.

## Regression checks

The lab resolves the returned Location like a browser for protocol-relative, backslash, look-alike host, userinfo, whitespace and `javascript:` inputs (all stay on the app), then keeps a normal path with query and fragment.
