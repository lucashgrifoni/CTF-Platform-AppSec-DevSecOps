/**
 * Lab-only: TLS config without min version and with ciphers weak habilitados (educational).
 * Contrast with iac-security-10: enforce minProtocolVersion TLSv1.2+, remove weak ciphers.
 */

module.exports = {
  minProtocolVersion: null,          // should be "TLSv1.2" or "TLSv1.3"
  ciphers: "RC4:DES:3DES:NULL:ALL",  // weak ciphers; should use safe modern list
  honorCipherOrder: false,
  rejectUnauthorized: false,
};
