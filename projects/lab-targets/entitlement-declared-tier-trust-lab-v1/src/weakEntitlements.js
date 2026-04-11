/**
 * Laboratório — access tiers derivados de valor declarado pelo cliente (escalada de entitlement).
 * Não usar em produção. Ver desafio business-logic-09.
 *
 * @param {{ serverResolvedTier?: string, clientDeclaredAccessTier?: string }} userLike
 * @returns {string}
 */
function resolveEffectiveTierUnsafe(userLike) {
  if (userLike.clientDeclaredAccessTier) {
    return userLike.clientDeclaredAccessTier;
  }
  return userLike.serverResolvedTier ?? "free";
}

/**
 * @param {{ serverResolvedTier?: string, clientDeclaredAccessTier?: string }} userLike
 * @returns {boolean}
 */
function canAccessPremiumReportsUnsafe(userLike) {
  const tier = resolveEffectiveTierUnsafe(userLike);
  return tier === "premium" || tier === "enterprise";
}

module.exports = { resolveEffectiveTierUnsafe, canAccessPremiumReportsUnsafe };
