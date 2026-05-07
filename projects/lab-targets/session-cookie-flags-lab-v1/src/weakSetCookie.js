/**
 * Lab — header Set-Cookie without flags of protection of the session.
 * Do not use in production. See challenge identity-session-01.
 *
 * @param {string} sessionToken value opaco of the session (lab)
 * @param {string} [path='/'] attribute Path of the cookie
 * @returns {string} value of header Set-Cookie minimal (HttpOnly/Secure/SameSite in missing)
 */
function buildWeakSessionCookieHeader(sessionToken, path = "/") {
  // Intentional: missingm HttpOnly, Secure, SameSite (and possible scope excessive).
  return `session=${encodeURIComponent(sessionToken)}; Path=${path}`;
}

module.exports = { buildWeakSessionCookieHeader };
