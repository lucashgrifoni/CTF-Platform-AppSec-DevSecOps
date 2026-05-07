/**
 * Lab-only: breakglass account without TTL, auditing or expirestion automatic (educational).
 * Contrast with iac-security-12: set short TTL, require dual approval, audit all usage, auto-revoke.
 */

module.exports = {
  breakglassAccountId: "emergency-admin",
  accessTtlHours: null,          // should be 1–4h max; null means indefinite
  requireDualApproval: false,    // should require the second approver
  auditEveryAccess: false,       // all breakglass sessions must be audited
  autoRevokeOnExpiry: false,     // credential must be revoked automaticlly after TTL
  alertOnUse: false,             // security team must be alerted on every use
};
