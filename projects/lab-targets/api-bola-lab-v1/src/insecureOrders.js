/**
 * Lab — BOLA: returns order by ID without checking ownership.
 * Do not use in production. See challenge api-security-01.
 */

/** @type {Record<string, { id: string; userId: string; total: number }>} */
const ORDERS = {
  "order-1": { id: "order-1", userId: "u-1", total: 10 },
  "order-2": { id: "order-2", userId: "u-2", total: 20 },
};

/**
 * Intentionally insecure: ignores userId on lookup.
 * @param {string} _userId authenticated user (not validated against the order)
 * @param {string} orderId
 */
function getOrderForUser(_userId, orderId) {
  return ORDERS[orderId] ?? null;
}

module.exports = { getOrderForUser, ORDERS };
