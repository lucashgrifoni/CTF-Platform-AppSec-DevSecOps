# sql-string-concat-lab-v1

Minimal example of **SQL injection via string building**: the identifier (or filter) from the request is **embedded directly** into the query **without** proper parameterization or escaping.

This code **does not** contact any database; it only returns the SQL string for lab discussion.

## Usage

- Supporting reading for the [`web-monolith-07`](../../challenges/web-monolith-07/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeSqlString.js` — intentionally weak pattern for lab discussion.
