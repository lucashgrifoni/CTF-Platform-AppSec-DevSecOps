/**
 * Lab — authentication without regeneration of the session (easyita session fixation).
 * Do not use in production. See challenge identity-session-02.
 *
 * @param {string} preAuthSessionId id of the session existing before of the login (can ter been fixed)
 * @param {boolean} credentialsValid whether the credentials were accepted
 * @returns {{ ok: boolean, sessionId?: string }}
 */
function completeLoginWithSession(preAuthSessionId, credentialsValid) {
  if (!credentialsValid) {
    return { ok: false };
  }
  // Intentional: deveria gerar new sessionId and invalidate the old; keeps the pre-login.
  return { ok: true, sessionId: preAuthSessionId };
}

module.exports = { completeLoginWithSession };
