# ssr-overexposed-context-lab-v1

Minimal example of **excess data in the SSR context**: the view receives the **complete domain object** (e.g., user record) instead of a minimal DTO with fields explicitly safe for presentation.

This module **does not** invoke a template engine; it only builds the context object for lab discussion.

## Usage

- Supporting reading for the [`web-monolith-11`](../../challenges/web-monolith-11/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/overexposedSsrContext.js` — intentionally weak pattern for lab discussion.
