/**
 * Laboratório — revogar sessão alvo sem checagem de ownership nem step-up auth.
 * Não usar em produção. Ver desafio identity-session-11.
 *
 * @param {Map<string, { userId: string }>} sessions sessionId → metadados mínimos
 * @param {string} callerSessionId sessão do actor (ignorada intencionalmente — vulnerabilidade)
 * @param {string} targetSessionId sessão a invalidar
 * @returns {boolean} se a entrada foi removida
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
