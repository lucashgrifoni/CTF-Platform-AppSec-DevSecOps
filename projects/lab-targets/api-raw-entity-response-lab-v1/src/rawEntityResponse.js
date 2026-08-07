/**
 * Lab — API payload = the internal entity with no field filtering.
 * Does not send an HTTP response. See challenge api-security-06.
 *
 * @param {Record<string, unknown>} userEntity “rich” record (lab)
 * @returns {{ jsonBody: Record<string, unknown> }}
 */
function buildUserDetailResponse(userEntity) {
  // Intentional: no pick() of safe fields; the client sees the same thing the repository does.
  return { jsonBody: { ...userEntity } };
}

module.exports = { buildUserDetailResponse };
