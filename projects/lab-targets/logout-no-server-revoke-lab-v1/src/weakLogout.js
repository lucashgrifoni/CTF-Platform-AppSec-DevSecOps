/**
 * Lab — logout without revoking the refresh token on the server (zombie session risk).
 * Do not use in production. See challenge identity-session-04.
 *
 * `refreshTokensByUser` represents tokens that are still valid in the backend; this flow neither removes
 * them nor marks them as revoked (the client merely stops showing the session).
 *
 * @param {string} userId
 * @param {Map<string, string>} refreshTokensByUser userId → opaque identifier of the still-issued refresh token
 * @returns {{ clientHintsCleared: boolean, serverRefreshStillIssued: boolean }}
 */
function performLogoutClientOnly(userId, refreshTokensByUser) {
  const serverRefreshStillIssued = refreshTokensByUser.has(userId);
  // Intentional: never calls delete/revoke on the store; an actor holding the refresh token can keep obtaining access tokens.
  return { clientHintsCleared: true, serverRefreshStillIssued };
}

module.exports = { performLogoutClientOnly };
