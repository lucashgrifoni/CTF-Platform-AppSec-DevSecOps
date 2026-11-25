# unsafe-nosql-filter-lab-v1

Minimal example of **NoSQL injection via filter**: the object passed to the query engine **replicates** the keys and values coming from the request **without** schema validation or an operator allowlist.

This module **does not** contact MongoDB or any other backend; it only builds the filter for lab discussion.

## Usage

- Supporting reading for the [`api-security-05`](../../challenges/api-security-05/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeNosqlFilter.js` — intentionally weak pattern for lab discussion.
