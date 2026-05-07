/**
 * Lab — XSS reflected: input echo in HTML without escape.
 * Do not use in production. See challenge web-monolith-03.
 *
 * @param {string} userQuery value from query string / input (lab)
 * @returns {string} minimal HTML page
 */
function buildSearchResultPage(userQuery) {
  // Intentional: missing encoding for HTML context.
  return `<!DOCTYPE html><html><body><p>Searched: ${userQuery}</p></body></html>`;
}

module.exports = { buildSearchResultPage };
