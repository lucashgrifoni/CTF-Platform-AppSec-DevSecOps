/**
 * Lab-only: breakglass account without TTL, auditing or automatic expiration (educational).
 * Contrast with iac-security-12: set a short TTL, require dual approval, audit all usage, auto-revoke.
 */

module.exports = {
  breakglassAccountId: "emergency-admin",
  accessTtlHours: null,          // should be 1–4h max; null means indefinite
  requireDualApproval: false,    // should require a second approver
  auditEveryAccess: false,       // all breakglass sessions must be audited
  autoRevokeOnExpiry: false,     // credential must be revoked automatically after TTL
  alertOnUse: false,             // the security team must be alerted on every use
};
