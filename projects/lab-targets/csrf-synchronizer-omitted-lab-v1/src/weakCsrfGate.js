/**
 * Laboratório — mutações autenticadas só com cookie de sessão, sem anti-CSRF (token ou double-submit).
 * Não usar em produção. Ver desafio identity-session-05.
 *
 * @param {boolean} hasSessionCookie
 * @param {string|undefined} synchronizerTokenFromBody anti-CSRF esperado no corpo/form (ignorado intencionalmente)
 * @param {boolean} doubleSubmitMatches se cookie double-submit coincide com campo hidden (ignorado intencionalmente)
 * @returns {boolean} se a mutação seria aceite
 */
function allowAuthenticatedMutation(hasSessionCookie, synchronizerTokenFromBody, doubleSubmitMatches) {
  void synchronizerTokenFromBody;
  void doubleSubmitMatches;
  return hasSessionCookie === true;
}

module.exports = { allowAuthenticatedMutation };
