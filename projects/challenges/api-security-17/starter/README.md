# Webhook authenticity: signature, timing-safe compare, replay window

The payment receiver currently acknowledges any JSON payment event with a nonempty ID. Edit `webhook.cjs` so only an authentic, fresh delivery can claim that ID. The lab uses fictional payments and an in-memory set of receipts.

Keep `createReceiver({ secret, now })`, which returns a function accepting `{ rawBody, timestamp, signature }` and returning a boolean. The lab supplies a shared placeholder secret and a clock in whole Unix seconds. The provider sends the timestamp as decimal text and a 64-character hex HMAC-SHA256 over the timestamp, one ASCII period, then the original body Buffer. Whitespace and UTF-8 bytes are significant.

Use a timing-safe MAC comparison. Allow a timestamp within 300 seconds of the clock in either direction, including the endpoints. Return false for invalid deliveries. Only a verified JSON event with a nonempty string ID can consume that ID. Subsequent deliveries of the same ID to this receiver must fail.

Run `ctf challenge validate api-security-17`.
