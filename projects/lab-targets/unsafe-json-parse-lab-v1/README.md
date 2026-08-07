# unsafe-json-parse-lab-v1

Minimal example of **fragile deserialization** in the JavaScript ecosystem: the request body is converted with `JSON.parse` **without** structural validation (schema), **without** rejecting unexpected keys and **without** type normalization before the result is used by the application.

This code **does not** run eval or load binary formats; it focuses on the anti-pattern of trusting the result of the parse.

## Usage

- Supporting reading for the challenge [`web-monolith-09`](../../challenges/web-monolith-09/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeJsonParse.js` — intentionally weak pattern for lab discussion.
