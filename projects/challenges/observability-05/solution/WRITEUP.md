# Correlation IDs you can trust

## Root cause

The wrapper copied `X-Request-Id` into a text line, so a newline in the header ended the real entry and started one the attacker wrote (CWE-117, log injection). The same happened with newlines in logged messages. Arrays and 10 KB values were echoed back, and the fallback counter produced predictable IDs that repeat after every restart.

## Fix and rationale

The reference writes each entry with `JSON.stringify`, which escapes control characters, so one call always produces one line. An incoming ID is reused only when it matches `^[A-Za-z0-9-]{8,64}$`. Anything else, including arrays, is replaced by `crypto.randomUUID()`. The response returns the same ID, so the client can quote it to support.

## Regression checks

The lab sends a forged header, a forged message, an oversized ID and a repeated header, and checks that each request still produces exactly its own three JSON lines. It also checks that a valid ID is kept and that two requests without an ID get distinct random IDs.
