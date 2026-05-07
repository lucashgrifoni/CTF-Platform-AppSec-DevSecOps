/**
 * Lab — parse of JSON of input without validation of scheme.
 * Do not grava state. See challenge web-monolith-09.
 *
 * @param {string} rawBody body textual (lab)
 * @returns {unknown}
 */
function parseRequestBodyTrustingJson(rawBody) {
  // Intentional: without schema, without reviver defensive, without reject __proto__/constructor jogadas.
  return JSON.parse(rawBody);
}

module.exports = { parseRequestBodyTrustingJson };
