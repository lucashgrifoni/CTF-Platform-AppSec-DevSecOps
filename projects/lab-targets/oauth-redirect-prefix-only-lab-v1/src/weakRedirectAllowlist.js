/**
 * Lab — redirect_uri validated by prefix (ineffective allowlist).
 * Do not use in production. See challenge identity-session-08.
 *
 * @param {string} requestedRedirectUri value received in the redirect_uri parameter
 * @param {string} registeredCallbackPrefix configured prefix (e.g., an authorized origin with no exact-match rule)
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
