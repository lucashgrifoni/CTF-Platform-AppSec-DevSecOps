/**
 * Lab-only: audit logging with no coverage of critical events (educational).
 * Contrast with observability-02: log all critical events with actor/action/resource/outcome.
 */

module.exports = {
  auditLoggingEnabled: false,      // should be true
  criticalEventsCovered: [],       // should include: login, logout, privilege_change, data_export, admin_action
  structuredFormat: false,         // should emit JSON with actor, action, resource, outcome, timestamp
  retentionDays: null,             // should be >= 90 days for audit compliance
  tamperProtection: false,         // logs must be write-once / forwarded to immutable sink
};
