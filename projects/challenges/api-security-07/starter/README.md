# A retried payment is charged once

Mobile clients retry `POST /api/payments` when the network drops, and support keeps refunding double charges. The handler in `payments.cjs` charges the card on every call.

Edit `payments.cjs` so that:

- every request must carry an `Idempotency-Key` header of 16 to 128 letters, digits, `_` or `-` (otherwise 400, no charge);
- the first request with a key charges and stores its response; a repeat with the same key and the same body returns the **same** response without charging again;
- the same key with a different body returns 422 without charging;
- keys are scoped to the user, so another user's identical key is an independent request;
- a key older than 24 hours is forgotten.

Validate your workspace with `ctf challenge validate api-security-07`.
