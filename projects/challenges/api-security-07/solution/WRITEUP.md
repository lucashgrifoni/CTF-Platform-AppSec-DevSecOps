# A retried payment is charged once

## Root cause

Every call to the handler charged the card. Network retries, double clicks and an attacker replaying a captured request all created new charges, and the API gave the client no way to say "this is the same attempt".

## Fix and rationale

The reference requires an `Idempotency-Key`, stores the first response per user and key, and replays it for identical retries. A different body with the same key is a client bug or tampering, so it gets 422. Scoping per user keeps one caller from reading another's result, and a 24-hour expiry bounds storage. In production the record is written atomically before calling the processor (so two concurrent retries cannot both charge), and the processor's own idempotency key is set too.

## Regression checks

The lab retries a payment, omits the key, reuses a key with another amount and reuses a key as another user, then checks two different orders and an expired key.
