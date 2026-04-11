/**
 * Laboratório — reserva de stock com check-then-act não atómico (oversell sob concorrência).
 * Não usar em produção. Ver desafio business-logic-08.
 *
 * @param {{ onHand: number }} skuState
 * @param {number} qty
 * @returns {boolean}
 */
function tryReserveUnitsUnsafe(skuState, qty) {
  const observed = skuState.onHand;
  if (observed < qty) {
    return false;
  }
  skuState.onHand = observed - qty;
  return true;
}

module.exports = { tryReserveUnitsUnsafe };
