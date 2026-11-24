const ORDERS = [
  { orderId: "order-1", userId: "u-1", totalCents: 2599, items: ["book"] },
  { orderId: "order-2", userId: "u-2", totalCents: 4999, items: ["keyboard"] },
];

function getOrderForUser(userId, orderId) {
  const order = ORDERS.find(entry => entry.orderId === String(orderId));
  if (!order || order.userId !== String(userId)) return null;
  return order;
}

module.exports = { getOrderForUser };
