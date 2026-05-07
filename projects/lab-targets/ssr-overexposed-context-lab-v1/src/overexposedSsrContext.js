/**
 * Lab — context of page SSR without projection secure of fields.
 * Do does not render HTML. See challenge web-monolith-11.
 *
 * @param {Record<string, unknown>} userRecord log “rich” (lab)
 * @returns {{ pageContext: { user: Record<string, unknown> } }}
 */
function buildSsrPageContext(userRecord) {
  // Intentional: template herda every the object; fields internal can aparecer in JSON-LD, debug, or leakage acidental.
  return { pageContext: { user: userRecord } };
}

module.exports = { buildSsrPageContext };
