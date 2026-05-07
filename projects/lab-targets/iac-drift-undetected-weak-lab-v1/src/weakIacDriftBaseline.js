/**
 * Lab-only: intentionally weak — in the active drift detection (educational).
 * Contrast with iac-security-05: enable scheduled plan/diff, alerts, and remediation workflows.
 */

module.exports = {
  iacDriftDetectionEnabled: false,
  compareDesiredVsCurrentSchedule: "never",
  alertOnConfigurationDrift: false,
  blockDeployOnDriftFinding: false,
};
