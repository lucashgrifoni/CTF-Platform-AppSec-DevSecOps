# no-rate-limit-lab-v1

Minimal example of the **absence of rate limiting**: requests are only counted per client identifier, **without** a limit, **without** a sliding window and **without** blocking (429).

## Usage

- Supporting reading for the [`api-security-03`](../../challenges/api-security-03/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unthrottledCounter.js` — intentionally weak pattern for lab discussion.
