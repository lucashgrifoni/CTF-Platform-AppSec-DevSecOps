/**
 * Lab — logout without revoking the refresh token in the server (risk of the session zombie).
 * Do not use in production. See challenge identity-session-04.
 *
 * `refreshTokensByUser` representa tokens ainda valids in the backend; this flow not the remove
 * or marca as revokeds (only the client deixa of show the session).
 *
 * @param {string} userId
 * @param {Map<string, string>} refreshTokensByUser userId → identifier opaco of the refresh ainda issued
 * @returns {{ clientHintsCleared: boolean, serverRefreshStillIssued: boolean }}
 */
function performLogoutClientOnly(userId, refreshTokensByUser) {
  const serverRefreshStillIssued = refreshTokensByUser.has(userId);
  // Intentional: not chama delete/revoke in the storage; a actor with the refresh token can continuesr the obtain access tokens.
  return { clientHintsCleared: true, serverRefreshStillIssued };
}

module.exports = { performLogoutClientOnly };
