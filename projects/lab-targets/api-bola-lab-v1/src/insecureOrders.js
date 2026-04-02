/**
 * Laboratório — BOLA: retorna pedido por ID sem checar ownership.
 * Não usar em produção. Ver desafio api-security-01.
 */

/** @type {Record<string, { id: string; userId: string; total: number }>} */
const ORDERS = {
  "order-1": { id: "order-1", userId: "u-1", total: 10 },
  "order-2": { id: "order-2", userId: "u-2", total: 20 },
};

/**
 * Intencionalmente inseguro: ignora userId ao buscar.
 * @param {string} _userId utilizador autenticado (não validado contra o pedido)
 * @param {string} orderId
 */
function getOrderForUser(_userId, orderId) {
  return ORDERS[orderId] ?? null;
}

module.exports = { getOrderForUser, ORDERS };
