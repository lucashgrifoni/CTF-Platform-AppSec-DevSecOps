const ORDERS = [
  { orderId: "order-1", userId: "u-1", totalCents: 2599, items: ["book"] },
  { orderId: "order-2", userId: "u-2", totalCents: 4999, items: ["keyboard"] },
];

// Insecure toggle (educational): MUST NOT exist in production.
// The challenge goal is to remove/disable this bypass.
const ALLOW_INSECURE_BOLA = true;

function getOrderById(orderId) {
  return ORDERS.find((o) => o.orderId === String(orderId)) ?? null;
}

/**
 * Vulnerable: returns the order without checking ownership when the toggle is on.
 * Expected fix: apply server-side check and remove the bypass.
 */
function getOrderForUser(userId, orderId) {
  const order = getOrderById(orderId);
  if (!order) return null;

  if (ALLOW_INSECURE_BOLA) {
    return order;
  }

  if (order.userId !== String(userId)) return null;
  return order;
}

module.exports = { getOrderForUser };

