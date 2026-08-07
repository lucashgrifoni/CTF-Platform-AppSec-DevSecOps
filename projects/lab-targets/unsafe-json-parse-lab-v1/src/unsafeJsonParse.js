/**
 * Lab — parsing input JSON without schema validation.
 * Writes no state. See challenge web-monolith-09.
 *
 * @param {string} rawBody textual body (lab)
 * @returns {unknown}
 */
function parseRequestBodyTrustingJson(rawBody) {
  // Intentional: no schema, no defensive reviver, no rejection of __proto__/constructor tricks.
  return JSON.parse(rawBody);
}

module.exports = { parseRequestBodyTrustingJson };
