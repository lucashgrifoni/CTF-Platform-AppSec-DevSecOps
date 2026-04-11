/**
 * Laboratório — preço final com cupões empilhados sem política de negócio (coupon stacking).
 * Não usar em produção. Ver desafio business-logic-02.
 *
 * Cada cupão válido aplica desconto sobre o subtotal original; os descontos somam-se
 * sem limite global (ex.: 10% + 15% + 20% = 45% de redução se todos forem aceites).
 */

/** @type {Record<string, { percentBps: number }>} desconto = subtotal * percentBps / 10000 (ex.: 1000 → 10%). */
const KNOWN_COUPONS = {
  SAVE10: { percentBps: 1000 },
  EXTRA15: { percentBps: 1500 },
  FLASH20: { percentBps: 2000 },
};

/**
 * @param {number} subtotalCents
 * @param {string[]} couponCodes
 * @returns {number} preço final em cêntimos (mínimo 0)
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
