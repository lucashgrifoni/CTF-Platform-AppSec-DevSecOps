# unsafe-json-parse-lab-v1

Minimal example of **fragile deserialization** in the JavaScript ecosystem: the request body is converted with `JSON.parse` **without** validation structural (schema), **without** rejection of keys unexpected and **without** normalization of types before being used by the application.

This code **not** runs eval or carrega formatos binarios; foca the anti-pattern typical of trust in the resultado of the parse.

## Usage

- Supporting reading for the challenge [`web-monolith-09`](../../challenges/web-monolith-09/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeJsonParse.js` — intentionally weak pattern for lab discussion.
