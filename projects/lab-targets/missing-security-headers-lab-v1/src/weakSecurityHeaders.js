/**
 * Lab — map of headers without baseline of security.
 * Do does not send response HTTP. See challenge web-monolith-10.
 *
 * @returns {Record<string, string>}
 */
function getBaselineSecurityHeaders() {
  // Intentional: without Strict-Transport-Security, Content-Security-Policy, X-Frame-Options,
  // X-Content-Type-Options, Referrer-Policy, Permissions-Policy, etc.
  return {
    Server: 'Lab-App/1.0',
  };
}

module.exports = { getBaselineSecurityHeaders };
