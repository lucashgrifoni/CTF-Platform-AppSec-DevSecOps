/**
 * Lab — access tiers derived from a value declared by the client (entitlement escalation).
 * Do not use in production. See challenge business-logic-09.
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
