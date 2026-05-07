/**
 * Lab — converts a request snapshot into the log string without redaction.
 * See challenge api-security-10.
 *
 * @param {{ headers?: Record<string, string>; body?: unknown }} requestLike
 * @returns {string}
 */
function serializeRequestForLog(requestLike) {
  // Intentional: full echo — Authorization, cookies, PII in the body, etc.
  return JSON.stringify(requestLike);
}

module.exports = { serializeRequestForLog };
