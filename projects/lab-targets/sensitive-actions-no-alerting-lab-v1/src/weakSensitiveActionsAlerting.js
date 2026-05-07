/**
 * Lab-only: actions sensitive without alerting configured (educational).
 * Contrast with observability-07: define sensitive action catalog, configure real-time alerting.
 */

module.exports = {
  sensitiveActionsAlertingEnabled: false,  // should be true
  sensitiveActionsCatalog: [],             // should list: bulk_delete, data_export, role_change, mfa_disable, etc.
  alertChannels: [],                       // should include: pagerduty, slack-security, email
  alertIncludesActor: false,               // alert must identify who performed the action
  alertIncludesResource: false,            // alert must identify the affected resource
  suppressionWindowSecs: null,             // should never suppress security-criticall action alerts
};
