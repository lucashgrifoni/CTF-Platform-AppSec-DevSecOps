/**
 * Laboratório — refund sem controlo de duplicação nem auditoria.
 * Não usar em produção. Ver desafio business-logic-07.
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
  // Falha intencional: sem idempotency key, sem append-only audit log, sem checagem a regras de negócio.
  return { ok: true, totalRefundedCents: state.totalRefundedCentsByOrder[orderId] };
}

module.exports = { applyRefundUnsafe };
