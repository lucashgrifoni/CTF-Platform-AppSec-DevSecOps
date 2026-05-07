/**
 * Lab — mutation of state without defesa CSRF.
 * Do not use in production. See challenge web-monolith-05.
 *
 * @param {Record<string, unknown>} body payload of the order (lab)
 * @returns {{ applied: true, action: unknown }}
 */
function handleStateChangeWithoutCsrf(body) {
  // Intentional: not exige token sincronizer, does not validate Origin/Referer, not uses methods safe only.
  const action = body?.action;
  return { applied: true, action };
}

module.exports = { handleStateChangeWithoutCsrf };
