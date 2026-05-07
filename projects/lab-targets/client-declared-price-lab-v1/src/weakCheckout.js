/**
 * Lab — total of checkout from price declared by the client (price tampering).
 * Do not use in production. See challenge business-logic-05.
 */

/**
 * @param {Array<{ sku: string; qty: number; clientDeclaredUnitPriceCents: number }>} lines
 * @returns {number} total in centimos
 */
function sumCartTotalUnsafe(lines) {
  let total = 0;
  for (const line of lines) {
    if (!line || typeof line.qty !== "number" || line.qty < 0) continue;
    // Intentional failure: uses price from the client instead of lookup server-side per sku.
    total += Math.floor((line.clientDeclaredUnitPriceCents ?? 0) * line.qty);
  }
  return total;
}

module.exports = { sumCartTotalUnsafe };
