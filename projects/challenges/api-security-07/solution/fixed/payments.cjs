// POST /api/payments for the lab API. `charge(amountCents, card)` calls the card processor.
// req: { userId, headers: { "idempotency-key"? }, body: { amountCents, card } }. now: ms.
// Returns { status, body }.
const TTL_MS = 24 * 60 * 60 * 1000;
const fingerprint = body => JSON.stringify([body?.amountCents, body?.card]);

exports.createPaymentHandler = function createPaymentHandler(charge) {
  let next = 1;
  const seen = new Map(); // `${userId}:${key}` -> { fingerprint, response, at }
  return function handle(req, now) {
    const key = req.headers?.["idempotency-key"];
    if (typeof key !== "string" || !/^[A-Za-z0-9_-]{16,128}$/.test(key)) {
      return { status: 400, body: { error: "Idempotency-Key header (16-128 characters) is required" } };
    }
    // Keys are scoped to the caller: another user's key never returns their payment.
    const slot = `${req.userId}:${key}`;
    const previous = seen.get(slot);
    if (previous && now - previous.at < TTL_MS) {
      if (previous.fingerprint !== fingerprint(req.body)) {
        return { status: 422, body: { error: "Idempotency-Key reused with a different request" } };
      }
      return previous.response; // replay the stored result, never charge again
    }
    const { amountCents, card } = req.body;
    const chargeId = charge(amountCents, card);
    const response = { status: 201, body: { paymentId: `p-${next++}`, chargeId, amountCents } };
    seen.set(slot, { fingerprint: fingerprint(req.body), response, at: now });
    return response;
  };
};
