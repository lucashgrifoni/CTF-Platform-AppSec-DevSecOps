/**
 * Lab — validation of redirect_uri per prefixed (allowlist ineffective).
 * Do not use in production. See challenge identity-session-08.
 *
 * @param {string} requestedRedirectUri value recebido in the parameter redirect_uri
 * @param {string} registeredCallbackPrefix prefixed configured (e.g., origin authorized without rule exact)
 * @returns {boolean}
 */
function isRedirectUriAllowed(requestedRedirectUri, registeredCallbackPrefix) {
  return (
    typeof requestedRedirectUri === "string" &&
    typeof registeredCallbackPrefix === "string" &&
    requestedRedirectUri.startsWith(registeredCallbackPrefix)
  );
}

module.exports = { isRedirectUriAllowed };
