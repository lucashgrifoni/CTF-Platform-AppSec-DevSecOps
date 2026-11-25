/**
 * Lab — mutations authenticated by the session cookie alone, with no anti-CSRF control (token or double-submit).
 * Do not use in production. See challenge identity-session-05.
 *
 * @param {boolean} hasSessionCookie
 * @param {string|undefined} synchronizerTokenFromBody anti-CSRF token expected in the request body/form (intentionally ignored)
 * @param {boolean} doubleSubmitMatches whether the double-submit cookie matches the hidden field (intentionally ignored)
 * @returns {boolean} whether the mutation would be accepted
 */
function allowAuthenticatedMutation(hasSessionCookie, synchronizerTokenFromBody, doubleSubmitMatches) {
  void synchronizerTokenFromBody;
  void doubleSubmitMatches;
  return hasSessionCookie === true;
}

module.exports = { allowAuthenticatedMutation };
