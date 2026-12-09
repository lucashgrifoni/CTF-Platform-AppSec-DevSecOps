# CORS for exactly two origins

The lab API uses cookies, and its responses carry account data. `corsHeaders(origin)` in `cors.cjs` decides which web origins may read those responses from JavaScript. Right now it reflects any origin with `Access-Control-Allow-Credentials: true`, so any website a user visits can read their data.

Edit `cors.cjs` so that:

- only `https://app.lab.test` and `https://admin.lab.test`, exactly, receive `Access-Control-Allow-Origin` (with their own origin) and `Access-Control-Allow-Credentials: true`;
- every other origin, including `null`, `http://app.lab.test`, look-alike suffixes and other subdomains, receives no allow headers;
- every response includes `Vary: Origin`.

Validate your workspace with `ctf challenge validate api-security-08`.
