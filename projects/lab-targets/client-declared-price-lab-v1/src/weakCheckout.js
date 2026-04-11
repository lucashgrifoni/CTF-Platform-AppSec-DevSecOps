/**
 * Laboratório — total de checkout a partir de preço declarado pelo cliente (price tampering).
 * Não usar em produção. Ver desafio business-logic-05.
 */

/**
 * @param {Array<{ sku: string; qty: number; clientDeclaredUnitPriceCents: number }>} lines
 * @returns {number} total em cêntimos
 */
function sumCartTotalUnsafe(lines) {
  let total = 0;
  for (const line of lines) {
    if (!line || typeof line.qty !== "number" || line.qty < 0) continue;
    // Falha intencional: usa preço do cliente em vez de lookup server-side por sku.
    total += Math.floor((line.clientDeclaredUnitPriceCents ?? 0) * line.qty);
  }
  return total;
}

module.exports = { sumCartTotalUnsafe };
