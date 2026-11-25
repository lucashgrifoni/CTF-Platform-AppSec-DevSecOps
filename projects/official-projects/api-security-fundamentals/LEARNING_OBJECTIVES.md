# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### BOLA: Object-level authorization (Fix-it) (`api-security-01`)

- Explain BOLA (Broken Object Level Authorization) in an API
- Apply an ownership check before returning objects

### Mass assignment / schema validation (`api-security-02`)

- Avoid unexpected fields
- Apply schema validation

### BFLA: admin functions open to regular accounts (Hunt + Fix) (`api-security-13`)

- Tell authentication (who you are) apart from function-level authorization (what you may do)
- Require a declared role on every admin function and refuse undeclared routes

### Prototype pollution in a preferences merge (Hunt + Fix) (`api-security-14`)

- Explain how a __proto__ key in a merged body changes every object in a Node process
- Merge only own, allowed keys and read authorization data as own properties

### Regular expression with catastrophic backtracking (ReDoS) (`api-security-15`)

- Explain how nested quantifiers make a backtracking engine take exponential time
- Write linear patterns and limit input length before matching

### GraphQL query depth and cost limits (`api-security-16`)

- Bound the nesting depth of a parsed query before field resolution.
- Charge every field occurrence to one budget across aliases and batched operations.

### Webhook authenticity: signature, timing-safe compare, replay window (`api-security-17`)

- Authenticate a timestamp and the exact request bytes with HMAC-SHA256 and a timing-safe comparison.
- Enforce a freshness window and prevent repeat processing of an authenticated event ID.

## Concept cards

### Rate limiting and abuse throttling (`api-security-03`)

- Define safe limits
- Instrument metrics and blocks

### Broken authentication: token handling (`api-security-04`)

- Avoid weak tokens
- Apply validation and rotation

### Injection in parameters (NoSQL/SQL) (`api-security-05`)

- Identify injection patterns
- Apply parameterization/escaping

### Excessive data exposure (`api-security-06`)

- Reduce exposed fields
- Apply DTO/view models

### Idempotency and replay protection (`api-security-07`)

- Define idempotency keys
- Avoid double-spend/replays

### Secure CORS and origins allowlist (`api-security-08`)

- Avoid CORS wildcard
- Apply consistent allowlist

### API schema drift and contract (OpenAPI) (`api-security-09`)

- Detect drift
- Apply contract-first

### Secure logging of requests/responses (`api-security-10`)

- Avoid logging PII/secrets
- Apply redaction

### Security headers for APIs (cache/no-store) (`api-security-11`)

- Apply no-store when appropriate
- Avoid caching sensitive data

### API gateway policy pack (`api-security-12`)

- Model policies
- Apply automated guardrails
