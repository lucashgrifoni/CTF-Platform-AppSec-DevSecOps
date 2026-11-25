/**
 * Lab — state mutation with no CSRF defense.
 * Do not use in production. See challenge web-monolith-05.
 *
 * @param {Record<string, unknown>} body request payload (lab)
 * @returns {{ applied: true, action: unknown }}
 */
function handleStateChangeWithoutCsrf(body) {
  // Intentional: does not require a synchronizer token, does not validate Origin/Referer, does not restrict itself to safe methods.
  const action = body?.action;
  return { applied: true, action };
}

module.exports = { handleStateChangeWithoutCsrf };
