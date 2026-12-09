# A rate limit clients cannot reset

## Root cause

The limiter keyed on `X-Forwarded-For`, a header any client can set. Rotating it gave the scraper a fresh quota per request. Behind a proxy, only the entries the proxy appends are trustworthy; everything to their left came from the client.

## Fix and rationale

The reference keys on a well-formed API key when present, otherwise on `remoteAddress`, reading the last `X-Forwarded-For` entry only when the request came from the known proxy. Malformed keys fall back to the address, so inventing keys does not help. A limited response is 429 with `Retry-After`. Frameworks have the same setting (Express `trust proxy` with an explicit address), and in production the counter lives in a shared store.

## Regression checks

The lab rotates `X-Forwarded-For` directly and behind the proxy, invents API keys, and checks the 429 response, then checks separate quotas for two clients behind the proxy and for a partner key.
