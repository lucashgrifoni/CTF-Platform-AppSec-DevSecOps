/**
 * Lab — mutations autentieachs so with cookie of the session, without anti-CSRF (token or double-submit).
 * Do not use in production. See challenge identity-session-05.
 *
 * @param {boolean} hasSessionCookie
 * @param {string|undefined} synchronizerTokenFromBody anti-CSRF expected in the body/form (ignored intentionally)
 * @param {boolean} doubleSubmitMatches if cookie double-submit coincide with field hidden (ignored intentionally)
 * @returns {boolean} if the mutation seria accepted
 */
function allowAuthenticatedMutation(hasSessionCookie, synchronizerTokenFromBody, doubleSubmitMatches) {
  void synchronizerTokenFromBody;
  void doubleSubmitMatches;
  return hasSessionCookie === true;
}

module.exports = { allowAuthenticatedMutation };
