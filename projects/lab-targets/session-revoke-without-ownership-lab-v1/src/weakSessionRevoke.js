/**
 * Lab — revoke session target without checagem of ownership or step-up auth.
 * Do not use in production. See challenge identity-session-11.
 *
 * @param {Map<string, { userId: string }>} sessions sessionId → metadata minimal
 * @param {string} callerSessionId session of the actor (ignored intentionally — vulnerabireadde)
 * @param {string} targetSessionId session the invalidate
 * @returns {boolean} if the input was removida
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
