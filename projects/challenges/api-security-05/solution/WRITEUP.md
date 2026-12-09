# A login that only takes strings

## Root cause

The request body is JSON, so a field can be an object. The code placed those values directly into the query, where `{"$ne": null}` is an operator meaning "anything". The body could also supply `passwordHash` directly. This is NoSQL injection: the same class as SQL injection, with operators instead of quotes.

## Fix and rationale

The reference accepts only string `username` and `password`, queries by username alone, and verifies the password in the application with a constant-time hash comparison. Unknown body fields are never copied into the query. Schema validation at the edge (for example with zod) and driver options that disable operators in user input give the same protection. In production, passwords use a slow hash such as Argon2id, not SHA-256.

## Regression checks

The lab tries `$ne`, operators in `passwordHash`, `$gt`, `$regex` and `$where` (all rejected), then a correct and a wrong password.
