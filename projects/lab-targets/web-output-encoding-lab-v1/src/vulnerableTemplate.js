/**
 * Lab — insecure concatenation in HTML (reflected XSS possible).
 * Do not use in production. See challenge web-monolith-02.
 *
 * @param {string} displayName input controllable by the "user"
 * @returns {string} HTML fragment
 */
function buildGreetingHtml(displayName) {
  // Intentional: missing escape/encoding for the HTML context.
  return `<div class="greeting">Hello, ${displayName}</div>`;
}

module.exports = { buildGreetingHtml };
