/**
 * Lab — refund without control of duplication or auditing.
 * Do not use in production. See challenge business-logic-07.
 */

/**
 * @param {{ totalRefundedCentsByOrder: Record<string, number> }} state
 * @param {string} orderId
 * @param {number} amountCents
 * @returns {{ ok: true; totalRefundedCents: number } | { ok: false }}
 */
function applyRefundUnsafe(state, orderId, amountCents) {
  if (amountCents <= 0 || !Number.isFinite(amountCents)) {
    return { ok: false };
  }
  const prev = state.totalRefundedCentsByOrder[orderId] ?? 0;
  state.totalRefundedCentsByOrder[orderId] = prev + amountCents;
  // Intentional failure: without idempotency key, without append-only audit log, without checagem the rules of negocio.
  return { ok: true, totalRefundedCents: state.totalRefundedCentsByOrder[orderId] };
}

module.exports = { applyRefundUnsafe };
