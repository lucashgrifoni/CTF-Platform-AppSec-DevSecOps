# openapi-drift-ignored-lab-v1

Minimal example of **unobserved schema drift**: the “gate” that should compare **responses/handlers** against the **OpenAPI contract** exists, but it **never** flags a divergence — the document and the code can drift apart with no alarm.

## Usage

- Supporting reading for challenge [`api-security-09`](../../challenges/api-security-09/).
- The expected solution is worked out in this challenge's `starter/`.

## Files

- `src/openapiDriftStub.js` — intentionally weak pattern for lab discussion.
