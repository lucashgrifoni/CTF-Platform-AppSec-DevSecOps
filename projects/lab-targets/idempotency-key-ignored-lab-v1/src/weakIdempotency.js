/**
 * Lab — never recognizes a resubmit with the same idempotency key.
 * Does not store keys. See challenge api-security-07.
 *
 * @param {string | undefined} idempotencyKey header or field (lab)
 * @returns {{ treatAsDuplicate: boolean; keySeen: boolean }}
 */
function classifyIdempotentRequest(idempotencyKey) {
  // Intentional: without lookup in store; replay and double-submit run the effect again.
  void idempotencyKey;
  return { treatAsDuplicate: false, keySeen: false };
}

module.exports = { classifyIdempotentRequest };
