/**
 * Lab-only: breakglass account sem TTL, auditoria ou expiração automática (educational).
 * Contrast with iac-security-12: set short TTL, require dual approval, audit all usage, auto-revoke.
 */

module.exports = {
  breakglassAccountId: "emergency-admin",
  accessTtlHours: null,          // should be 1–4h max; null means indefinite
  requireDualApproval: false,    // should require a second approver
  auditEveryAccess: false,       // all breakglass sessions must be audited
  autoRevokeOnExpiry: false,     // credential must be revoked automatically after TTL
  alertOnUse: false,             // security team must be alerted on every use
};
