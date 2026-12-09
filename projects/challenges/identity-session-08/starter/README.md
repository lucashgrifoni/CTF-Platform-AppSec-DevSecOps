# Codes go only to registered callbacks

The lab OAuth server sends authorization codes to the `redirect_uri` in the request, after `validateRedirect(clients, clientId, redirectUri)` in `redirect.cjs` approves it. The check uses `startsWith`, so `https://app.lab.test/oauth/callback/../../redirect?to=...` passes for the web app: the path climbs out of the callback into an open redirect, and the attacker receives the user's code. The CLI, meanwhile, cannot use the random local port it needs.

The registered clients are in `clients.json`. Edit `redirect.cjs` so that:

- a redirect URI is accepted only if it is **exactly** one of the client's registered URIs;
- for a `native` client registered with `http://127.0.0.1/<path>`, any port on `127.0.0.1` with the same path is also accepted (RFC 8252), with no query, fragment or credentials;
- unknown client IDs, including names like `__proto__`, are refused.

Validate your workspace with `ctf challenge validate identity-session-08`.
