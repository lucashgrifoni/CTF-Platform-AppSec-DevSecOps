/**
 * Lab-only: intentionally weak — treats encryption at rest the optional (educational).
 * Compare with iac-security-03 starter goals (mandatory requirement + defaults safe).
 */

module.exports = {
  /** @type {'optional' | 'required'} */
  storageEncryptionAtRestPolicy: "optional",
  sseAlgorithm: null,
  customerManagedKeyId: null,
  blockUnencryptedWrites: false,
};
