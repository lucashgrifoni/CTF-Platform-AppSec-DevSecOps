// Refunds for the lab shop. `order` = { id, customerId, paidCents, paymentMethod, paidAt }.
// `refunds` is the list of refunds already issued for this order.
// Returns the refund to issue, or null when the request is refused.
exports.requestRefund = function requestRefund(order, refunds, request, now) {
  if (request.amountCents <= 0) return null;
  return {
    orderId: order.id,
    amountCents: request.amountCents,
    method: request.method ?? order.paymentMethod,
    approvedBy: request.actor.id,
  };
};
