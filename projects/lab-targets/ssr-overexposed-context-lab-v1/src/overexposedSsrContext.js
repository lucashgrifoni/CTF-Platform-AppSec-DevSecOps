/**
 * Lab — SSR page context without a secure projection of fields.
 * Does not render HTML. See challenge web-monolith-11.
 *
 * @param {Record<string, unknown>} userRecord “rich” record (lab)
 * @returns {{ pageContext: { user: Record<string, unknown> } }}
 */
function buildSsrPageContext(userRecord) {
  // Intentional: the template inherits the whole object; internal fields can appear in JSON-LD, debug output, or an accidental leak.
  return { pageContext: { user: userRecord } };
}

module.exports = { buildSsrPageContext };
