/**
 * Lab — sets Allow-Origin by echoing the request, with no allowlist.
 * See challenge api-security-08.
 *
 * @param {string | undefined} requestOrigin value of the Origin header
 * @returns {string} value to send in Access-Control-Allow-Origin
 */
function resolveAllowOrigin(requestOrigin) {
  // Intentional: no match against a fixed set; * when absent; otherwise a full echo.
  if (requestOrigin === undefined || requestOrigin === '') {
    return '*';
  }
  return requestOrigin;
}

module.exports = { resolveAllowOrigin };
