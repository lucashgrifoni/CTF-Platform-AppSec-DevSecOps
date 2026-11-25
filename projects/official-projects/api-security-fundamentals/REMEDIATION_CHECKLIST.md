# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Every object access checks that the caller may act on that specific object, not only that they are logged in.
- [ ] Administrative functions check the caller's role on the server, regardless of what the client shows.
- [ ] Request bodies are validated against an allowlist schema; fields the client must not set are rejected or ignored.
- [ ] Inputs have limits on size, depth, query cost and rate, and regular expressions are safe against backtracking.
- [ ] Object merges and deserialization refuse keys such as `__proto__`, `constructor` and `prototype`.
- [ ] Webhooks verify a signature with a timing-safe comparison and reject messages outside a short replay window.
- [ ] Responses return only the fields the caller needs; errors do not leak internals.
- [ ] The OpenAPI contract and the implementation are checked against each other in CI.
