# ssrf-unsafe-fetch-lab-v1

Minimal example of an **SSRF surface**: the destination of the HTTP request is derived **directly** from user input **without** a host allowlist, **without** blocking internal IPs/metadata, and **without** rebound DNS validation.

This code **does not** make network requests; it only serves as discussion material for an insecure design.

## Usage

- Supporting reading for the [`web-monolith-04`](../../challenges/web-monolith-04/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeFetchTarget.js` — intentionally weak pattern for lab discussion.
