/**
 * Lab — header map with no security baseline.
 * Does not send an HTTP response. See challenge web-monolith-10.
 *
 * @returns {Record<string, string>}
 */
function getBaselineSecurityHeaders() {
  // Intentional: no Strict-Transport-Security, Content-Security-Policy, X-Frame-Options,
  // X-Content-Type-Options, Referrer-Policy, Permissions-Policy, etc.
  return {
    Server: 'Lab-App/1.0',
  };
}

module.exports = { getBaselineSecurityHeaders };
