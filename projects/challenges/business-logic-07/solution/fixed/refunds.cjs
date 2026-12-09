// Refunds for the lab shop. `order` = { id, customerId, paidCents, paymentMethod, paidAt }.
// `refunds` is the list of refunds already issued for this order.
// Returns the refund to issue, or null when the request is refused.
const WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

exports.requestRefund = function requestRefund(order, refunds, request, now) {
  const { actor, amountCents } = request;
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) return null;
  // Customers refund their own orders; support agents may refund any order.
  if (!(actor?.role === "support" || (actor?.role === "customer" && actor.id === order.customerId))) return null;
  if (!(now - order.paidAt <= WINDOW_MS) || now < order.paidAt) return null;
  const alreadyRefunded = refunds.reduce((sum, refund) => sum + refund.amountCents, 0);
  if (alreadyRefunded + amountCents > order.paidCents) return null;
  // Money goes back only to the method that paid.
  if (request.method !== undefined && request.method !== order.paymentMethod) return null;
  return { orderId: order.id, amountCents, method: order.paymentMethod, approvedBy: actor.id };
};
