# Guardrails for AI-suggested code

AI assistants write a growing share of the lab team's code. `guard(diff)` in `aiGuard.cjs` checks AI-generated diffs before merge, but only for `password = "..."`. A review of last quarter's AI-authored pull requests found disabled TLS checks, SQL built with string templates, MD5 password hashes, `eval`, open CORS and reset tokens from `Math.random()`.

Edit `aiGuard.cjs` so it reports `{ rule, file, line }` for:

- `hardcoded-secret`: a password, secret, API key, token or private key assigned a literal of 8+ characters;
- `tls-disabled`: `rejectUnauthorized: false`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `verify=False`, `InsecureSkipVerify: true`;
- `sql-concat`: a query, execute or raw call whose SQL is built with `+` or `${...}`;
- `weak-hash`: `createHash('md5')` or `createHash('sha1')`;
- `dynamic-code`: `eval(` or `new Function(`;
- `permissive-cors`: `origin: true` or `origin: '*'`;
- `insecure-random`: `Math.random()` used for a token.

The safe equivalents (environment variables, `$1` placeholders, SHA-256, `randomBytes`, an origin list) raise nothing.

Validate your workspace with `ctf challenge validate ai-security-05`.
