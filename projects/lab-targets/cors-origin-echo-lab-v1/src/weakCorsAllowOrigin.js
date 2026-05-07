/**
 * Lab — define Allow-Origin per eco of the order, without allowlist.
 * See challenge api-security-08.
 *
 * @param {string | undefined} requestOrigin value of the header Origin
 * @returns {string} value the sendsr in Access-Control-Allow-Origin
 */
function resolveAllowOrigin(requestOrigin) {
  // Intentional: without match against set fixed; * if missing; case contrary eco total.
  if (requestOrigin === undefined || requestOrigin === '') {
    return '*';
  }
  return requestOrigin;
}

module.exports = { resolveAllowOrigin };
