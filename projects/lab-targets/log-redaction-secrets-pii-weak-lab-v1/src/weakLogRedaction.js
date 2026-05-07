/**
 * Lab-only: logger without redaction of secrets and PII (educational).
 * Contrast with observability-01: apply automatic redaction, field allowlist, non-exposure tests.
 */

module.exports = {
  redactionEnabled: false,       // should be true
  piiFieldsRedacted: [],         // should list: email, cpf, phone, ssn, etc.
  secretsFieldsRedacted: [],     // should list: password, token, apiKey, secret, etc.
  logLevel: "debug",             // debug exposes full objects including secrets
  maskChar: null,                // should be "***REDACTED***"
};
