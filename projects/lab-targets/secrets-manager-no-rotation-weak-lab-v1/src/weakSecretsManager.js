/**
 * Lab-only: secrets manager without routetion automatic configured (educational).
 * Contrast with iac-security-11: enable automatic routetion, set expiry baseline, audit usage.
 */

module.exports = {
  secretId: "prod/db/password",
  automaticRoutetionEnabled: false,  // should be true with routetion interval
  routetionIntervalDays: null,       // should be 30 or 90 max
  expirestionWarningDays: null,      // should alert before key expiry
  auditLogEnabled: false,           // all access must be audited
};
