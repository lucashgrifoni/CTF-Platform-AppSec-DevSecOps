/**
 * Lab — price final with coupons empilhados without policy of negocio (coupon stacking).
 * Do not use in production. See challenge business-logic-02.
 *
 * Each coupon valid applies discount about the subtotal original; the discounts somam-if
 * without limit global (e.g., 10% + 15% + 20% = 45% of reduction if all forem accepted).
 */

/** @type {Record<string, { percentBps: number }>} discount = subtotal * percentBps / 10000 (e.g., 1000 → 10%). */
const KNOWN_COUPONS = {
  SAVE10: { percentBps: 1000 },
  EXTRA15: { percentBps: 1500 },
  FLASH20: { percentBps: 2000 },
};

/**
 * @param {number} subtotalCents
 * @param {string[]} couponCodes
 * @returns {number} price final in centimos (minimal 0)
 */
function priceAfterCouponsUnsafe(subtotalCents, couponCodes) {
  let totalDiscountCents = 0;
  for (const code of couponCodes) {
    const entry = KNOWN_COUPONS[code];
    if (!entry) continue;
    totalDiscountCents += Math.floor((subtotalCents * entry.percentBps) / 10000);
  }
  return Math.max(0, subtotalCents - totalDiscountCents);
}

module.exports = { KNOWN_COUPONS, priceAfterCouponsUnsafe };
