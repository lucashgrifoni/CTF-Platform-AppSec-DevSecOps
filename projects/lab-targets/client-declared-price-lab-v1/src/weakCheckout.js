/**
 * Lab — checkout total computed from a price declared by the client (price tampering).
 * Do not use in production. See challenge business-logic-05.
 */

/**
 * @param {Array<{ sku: string; qty: number; clientDeclaredUnitPriceCents: number }>} lines
 * @returns {number} total in cents
 */
function sumCartTotalUnsafe(lines) {
  let total = 0;
  for (const line of lines) {
    if (!line || typeof line.qty !== "number" || line.qty < 0) continue;
    // Intentional flaw: uses the client's price instead of a server-side lookup by SKU.
    total += Math.floor((line.clientDeclaredUnitPriceCents ?? 0) * line.qty);
  }
  return total;
}

module.exports = { sumCartTotalUnsafe };
