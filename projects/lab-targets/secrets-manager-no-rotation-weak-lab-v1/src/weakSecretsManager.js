/**
 * Lab-only: secrets manager configured without automatic rotation (educational).
 * Contrast with iac-security-11: enable automatic rotation, set an expiry baseline, audit usage.
 */

module.exports = {
  secretId: "prod/db/password",
  automaticRotationEnabled: false,  // should be true, with a rotation interval
  rotationIntervalDays: null,       // should be 30 or 90 max
  expirationWarningDays: null,      // should alert before key expiry
  auditLogEnabled: false,           // all access must be audited
};
