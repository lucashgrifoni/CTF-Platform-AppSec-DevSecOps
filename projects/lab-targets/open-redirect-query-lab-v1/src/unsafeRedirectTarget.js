/**
 * Lab — redirect destination taken from a parameter without validation.
 * It does not set Location and does not respond to the client. See challenge web-monolith-08.
 *
 * @param {string | undefined} nextUrl value of the parameter (e.g., the `next` query parameter)
 * @returns {{ redirectTo: string | undefined }}
 */
function resolveRedirectTarget(nextUrl) {
  // Intentional: no host allowlist, no blocking of dangerous schemes, no safe relative path.
  return { redirectTo: nextUrl };
}

module.exports = { resolveRedirectTarget };
