// POST /api/payments for the lab API. `charge(amountCents, card)` calls the card processor.
// req: { userId, headers: { "idempotency-key"? }, body: { amountCents, card } }. now: ms.
// Returns { status, body }.
exports.createPaymentHandler = function createPaymentHandler(charge) {
  let next = 1;
  return function handle(req, now) {
    const { amountCents, card } = req.body;
    const chargeId = charge(amountCents, card);
    return { status: 201, body: { paymentId: `p-${next++}`, chargeId, amountCents } };
  };
};
