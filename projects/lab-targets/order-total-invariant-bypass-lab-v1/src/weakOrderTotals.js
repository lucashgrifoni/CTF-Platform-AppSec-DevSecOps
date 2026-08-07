/**
 * Lab — the order total is taken on trust from the client, so the
 * `sum(line items) == total` invariant is never enforced server-side.
 * Do not use in production. See challenge business-logic-10.
 *
 * @param {{ sku: string, qty: number, unitPrice: number }[]} lines
 * @returns {number}
 */
function recomputeTotalFromLines(lines) {
  return lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);
}

/**
 * @param {{ lines: { sku: string, qty: number, unitPrice: number }[], clientReportedTotal: number }} order
 * @returns {{ ok: boolean, chargedAmount?: number }}
 */
function finalizeOrderUnsafe(order) {
  const charged = order.clientReportedTotal;
  if (charged <= 0) {
    return { ok: false };
  }
  return { ok: true, chargedAmount: charged };
}

module.exports = { recomputeTotalFromLines, finalizeOrderUnsafe };
