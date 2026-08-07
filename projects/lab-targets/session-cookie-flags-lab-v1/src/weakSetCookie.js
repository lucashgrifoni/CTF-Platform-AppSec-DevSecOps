/**
 * Lab — Set-Cookie header without session protection flags.
 * Do not use in production. See challenge identity-session-01.
 *
 * @param {string} sessionToken opaque session value (lab)
 * @param {string} [path='/'] cookie Path attribute
 * @returns {string} minimal Set-Cookie header value (HttpOnly/Secure/SameSite missing)
 */
function buildWeakSessionCookieHeader(sessionToken, path = "/") {
  // Intentional: HttpOnly, Secure and SameSite are missing (and the scope may be excessive).
  return `session=${encodeURIComponent(sessionToken)}; Path=${path}`;
}

module.exports = { buildWeakSessionCookieHeader };
