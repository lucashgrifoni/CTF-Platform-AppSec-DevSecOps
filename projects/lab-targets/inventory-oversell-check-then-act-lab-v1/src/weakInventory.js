/**
 * Lab — reservation of stock with check-then-act not atomic (oversell under concurrency).
 * Do not use in production. See challenge business-logic-08.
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
