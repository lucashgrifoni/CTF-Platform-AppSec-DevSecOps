# A pattern must never have two ways to match the same text

## Root cause

The local part of the pattern was `([a-zA-Z0-9._%+-]+)*`: a repeated group whose content is itself repeated. A run of letters can be split between the inner `+` and the outer `*` in exponentially many ways. When the input does not match (no `@`, a trailing `!`), JavaScript's backtracking engine tries every split before failing: 32 letters already take seconds, a few more take minutes. Node runs request handlers on one thread, so a single request stops the whole service. This is regular expression denial of service (ReDoS, CWE-1333).

## Fix and rationale

The reference fix:

- checks the length first (254 characters, the limit for an address in SMTP), so no pattern ever sees a huge input;
- uses a pattern with no nested or overlapping quantifiers: `[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}`. Each repeated part is separated by a fixed character (`@` or `.`), so there is only one way to split any input, and matching time grows linearly.

A length limit alone is not enough: the original pattern already hangs on 32 characters.

## Keeping it fixed

- Run a ReDoS checker (for example `recheck` or `safe-regex2`) on patterns in CI.
- For user input, prefer a linear-time engine such as RE2 (`re2` for Node), or a simple parser.
- Put a size limit on request bodies and fields before any validation runs.
