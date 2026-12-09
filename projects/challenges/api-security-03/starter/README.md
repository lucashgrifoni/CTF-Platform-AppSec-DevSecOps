# A rate limit clients cannot reset

The lab public API allows 10 requests per minute per client. A scraper sends thousands per minute anyway: the limiter in `rateLimit.cjs` identifies clients by the `X-Forwarded-For` header, which the scraper simply changes on every request.

The API sits behind one load balancer at `10.0.0.5`, which appends the client's address to `X-Forwarded-For`. Edit `rateLimit.cjs` so that:

- a client that sends a well-formed `X-API-Key` (16 to 64 letters, digits, `_` or `-`) is limited per key;
- otherwise the client is its address: `remoteAddress`, or, only when the request comes from `10.0.0.5`, the **last** entry of `X-Forwarded-For`;
- a limited request gets status 429 and a `retry-after` header in seconds.

Real clients behind the load balancer keep separate quotas.

Validate your workspace with `ctf challenge validate api-security-03`.
