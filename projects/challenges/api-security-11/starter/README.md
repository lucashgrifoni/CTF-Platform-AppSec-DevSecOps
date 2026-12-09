# Headers that keep API data where it belongs

`apiHeaders(route)` in `apiHeaders.cjs` sets the response headers of the lab API. A user reported seeing someone else's account page on a shared office computer: the browser had cached `/api/me`. The scan also flagged that the API advertises its framework and lets browsers sniff content types.

Edit `apiHeaders.cjs` so every response has:

- `Content-Type: application/json; charset=utf-8` and `X-Content-Type-Options: nosniff`;
- `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`;
- `Strict-Transport-Security` with a max-age of at least a year;
- no `X-Powered-By` (or `Server`) header;
- `Cache-Control: no-store`, except routes with `publicCache: true` that are **not** authenticated, which may use `public, max-age=300`.

Validate your workspace with `ctf challenge validate api-security-11`.
