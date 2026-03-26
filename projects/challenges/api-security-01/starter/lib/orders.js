const ORDERS = [
  { orderId: "order-1", userId: "u-1", totalCents: 2599, items: ["book"] },
  { orderId: "order-2", userId: "u-2", totalCents: 4999, items: ["keyboard"] },
];

// Toggle inseguro (educacional): NÃO deve existir em produção.
// O objetivo do challenge é remover/desativar esse bypass.
const ALLOW_INSECURE_BOLA = true;

function getOrderById(orderId) {
  return ORDERS.find((o) => o.orderId === String(orderId)) ?? null;
}

/**
 * Vulnerável: retorna o pedido sem checar ownership quando o toggle está ativo.
 * Fix esperado: aplicar checagem server-side e remover o bypass.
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

