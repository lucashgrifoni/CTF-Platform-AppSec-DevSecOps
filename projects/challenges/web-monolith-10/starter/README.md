# A hardened baseline for every page

`pageHeaders()` in `pageHeaders.cjs` sets the headers of every HTML page of the lab app. A scan flagged that pages have no Content Security Policy, can be framed by any site, do not enforce HTTPS, allow content sniffing and advertise the framework version.

Edit `pageHeaders.cjs` so every page has:

- a `Content-Security-Policy` that allows scripts, styles and images only from `'self'` (images may also use `data:`), with no `'unsafe-inline'`, `'unsafe-eval'` or wildcards for scripts, and with `object-src 'none'`, `base-uri 'none'` (or `'self'`) and `frame-ancestors 'none'`;
- `Strict-Transport-Security` with `max-age` of at least one year;
- `X-Content-Type-Options: nosniff` and a `Referrer-Policy` such as `strict-origin-when-cross-origin`;
- no `X-Powered-By`.

The app serves all its scripts and styles from its own files, so `'self'` is enough.

Validate your workspace with `ctf challenge validate web-monolith-10`.
