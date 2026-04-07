/**
 * Laboratório — autenticação sem regeneração de sessão (facilita session fixation).
 * Não usar em produção. Ver desafio identity-session-02.
 *
 * @param {string} preAuthSessionId id de sessão existente antes do login (pode ter sido fixado)
 * @param {boolean} credentialsValid se as credenciais foram aceites
 * @returns {{ ok: boolean, sessionId?: string }}
 */
function completeLoginWithSession(preAuthSessionId, credentialsValid) {
  if (!credentialsValid) {
    return { ok: false };
  }
  // Intencional: deveria gerar novo sessionId e invalidar o antigo; mantém o pré-login.
  return { ok: true, sessionId: preAuthSessionId };
}

module.exports = { completeLoginWithSession };
