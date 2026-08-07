/**
 * Lab — pass-through document filter (NoSQL anti-pattern).
 * Runs no queries. See challenge api-security-05.
 *
 * @param {Record<string, unknown>} clientFilter filters coming from the client (lab)
 * @returns {{ findFilter: Record<string, unknown> }}
 */
function buildUserFindFilter(clientFilter) {
  // Intentional: operators such as $gt, $ne, $regex can be injected by the client.
  return { findFilter: { ...clientFilter } };
}

module.exports = { buildUserFindFilter };
