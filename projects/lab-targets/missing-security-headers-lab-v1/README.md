# missing-security-headers-lab-v1

Minimal example of **weak hardening at the headers level**: the returned map **does not** include common policies (HSTS, CSP, framing control, anti–MIME-sniffing, etc.), reflecting a neglected baseline.

This module **does not** apply headers to real requests; it only exposes the object for lab discussion.

## Usage

- Supporting reading for the [`web-monolith-10`](../../challenges/web-monolith-10/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/weakSecurityHeaders.js` — intentionally weak pattern for lab discussion.
