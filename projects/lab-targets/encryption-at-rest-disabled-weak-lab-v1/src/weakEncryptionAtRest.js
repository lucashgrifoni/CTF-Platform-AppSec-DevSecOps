/**
 * Lab-only: intentionally weak — treats encryption at rest as optional (educational).
 * Compare with iac-security-03 starter goals (obrigatoriedade + defaults seguros).
 */

module.exports = {
  /** @type {'optional' | 'required'} */
  storageEncryptionAtRestPolicy: "optional",
  sseAlgorithm: null,
  customerManagedKeyId: null,
  blockUnencryptedWrites: false,
};
