/**
 * Laboratório — logout sem revogar o refresh token no servidor (risco de sessão zumbi).
 * Não usar em produção. Ver desafio identity-session-04.
 *
 * `refreshTokensByUser` representa tokens ainda válidos no backend; este fluxo não os remove
 * nem marca como revogados (apenas o cliente deixa de mostrar a sessão).
 *
 * @param {string} userId
 * @param {Map<string, string>} refreshTokensByUser userId → identificador opaco do refresh ainda emitido
 * @returns {{ clientHintsCleared: boolean, serverRefreshStillIssued: boolean }}
 */
function performLogoutClientOnly(userId, refreshTokensByUser) {
  const serverRefreshStillIssued = refreshTokensByUser.has(userId);
  // Intencional: não chama delete/revoke no armazenamento; um actor com o refresh token pode continuar a obter access tokens.
  return { clientHintsCleared: true, serverRefreshStillIssued };
}

module.exports = { performLogoutClientOnly };
