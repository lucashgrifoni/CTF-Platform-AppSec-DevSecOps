/**
 * Lab-only: secrets manager sem rotação automática configurada (educational).
 * Contrast with iac-security-11: enable automatic rotation, set expiry baseline, audit usage.
 */

module.exports = {
  secretId: "prod/db/password",
  automaticRotationEnabled: false,  // should be true with rotation interval
  rotationIntervalDays: null,       // should be 30 or 90 max
  expirationWarningDays: null,      // should alert before key expiry
  auditLogEnabled: false,           // all access must be audited
};
