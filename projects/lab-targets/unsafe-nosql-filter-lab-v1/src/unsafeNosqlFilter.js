/**
 * Lab — filter of document pass-through (anti-pattern NoSQL).
 * Do does not perform queries. See challenge api-security-05.
 *
 * @param {Record<string, unknown>} clientFilter filters coming from the client (lab)
 * @returns {{ findFilter: Record<string, unknown> }}
 */
function buildUserFindFilter(clientFilter) {
  // Intentional: operators as $gt, $ne, $regex can be injectados by the client.
  return { findFilter: { ...clientFilter } };
}

module.exports = { buildUserFindFilter };
