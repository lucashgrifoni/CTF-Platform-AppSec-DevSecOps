/**
 * Lab — revokes a target session without an ownership check or step-up auth.
 * Do not use in production. See challenge identity-session-11.
 *
 * @param {Map<string, { userId: string }>} sessions sessionId → minimal metadata
 * @param {string} callerSessionId the actor's session (intentionally ignored — this is the vulnerability)
 * @param {string} targetSessionId the session to invalidate
 * @returns {boolean} whether the entry was removed
 */
function revokeSessionWithoutOwnershipCheck(sessions, callerSessionId, targetSessionId) {
  void callerSessionId;
  if (!sessions.has(targetSessionId)) {
    return false;
  }
  sessions.delete(targetSessionId);
  return true;
}

module.exports = { revokeSessionWithoutOwnershipCheck };
