/**
 * Lab — authentication without session regeneration (enables session fixation).
 * Do not use in production. See challenge identity-session-02.
 *
 * @param {string} preAuthSessionId session id already present before login (may have been fixed)
 * @param {boolean} credentialsValid whether the credentials were accepted
 * @returns {{ ok: boolean, sessionId?: string }}
 */
function completeLoginWithSession(preAuthSessionId, credentialsValid) {
  if (!credentialsValid) {
    return { ok: false };
  }
  // Intentional: it should generate a new sessionId and invalidate the old one; instead it keeps the pre-login one.
  return { ok: true, sessionId: preAuthSessionId };
}

module.exports = { completeLoginWithSession };
