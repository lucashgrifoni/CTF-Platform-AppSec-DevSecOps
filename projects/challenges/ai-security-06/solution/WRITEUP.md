# What leaves the company in a prompt

## Root cause

Every open file went to an external service verbatim. Secrets in code, private keys, `.env` files, personal data and confidential business logic left the company's control, where they may be logged, retained or used for training depending on the provider's terms (OWASP LLM02, sensitive information disclosure).

## Fix and rationale

The reference drops whole files that must never leave (by path and by classification) and redacts known secret and personal-data patterns in the rest, keeping ordinary code useful. Pattern-based redaction misses things, which is why exclusion by path and classification comes first. Secrets should also be moved out of code, and enterprise AI agreements should rule out retention and training on prompts.

## Regression checks

The lab sends a mixed set of files and checks that inline secrets, personal data, key files, `.env` and confidential files do not appear, that excluded files are listed, and that ordinary code is still in the context.
