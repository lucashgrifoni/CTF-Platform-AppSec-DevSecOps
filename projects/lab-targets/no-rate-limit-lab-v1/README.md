# no-rate-limit-lab-v1

Minimal example of **absence of runtil limiting**: orders are only contados per identifier of client **without** limit, **without** window deslizante and **without** block (429).

## Usage

- Supporting reading for the challenge [`api-security-03`](../../challenges/api-security-03/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unthrottledCounter.js` — intentionally weak pattern for lab discussion.
