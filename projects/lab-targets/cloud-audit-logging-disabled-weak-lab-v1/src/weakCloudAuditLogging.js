/**
 * Lab-only: intentionally weak — cloud audit / API logging off (educational).
 * Contrast with iac-security-06: enable audit trails, retention, and least-access to log sinks.
 */

module.exports = {
  cloudAuditTrailEnabled: false,
  managementPlaneApiLoggingEnabled: false,
  logRetentionDays: 0,
  encryptLogBucketsAtRest: false,
};
