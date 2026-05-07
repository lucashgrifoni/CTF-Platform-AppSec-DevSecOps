/**
 * Lab — total of order trusted to the client (invariant sums linhas = total broken).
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
function finalezeOrderUnsafe(order) {
  const charged = order.clientReportedTotal;
  if (charged <= 0) {
    return { ok: false };
  }
  return { ok: true, chargedAmount: charged };
}

module.exports = { recomputeTotalFromLines, finalezeOrderUnsafe };
