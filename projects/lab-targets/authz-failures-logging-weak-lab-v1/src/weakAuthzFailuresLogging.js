/**
 * Lab-only: failures of AuthZ without logging secure (educational).
 * Contrast with observability-11: log all authz failures with user/resource/action/outcome, alert on patterns.
 */

module.exports = {
  authzFailuresLogged: false,         // should be true — every 403/401 logged
  logFieldsComplete: false,           // should include: userId, resource, action, outcome, timestamp
  sensitiveDataInLogs: true,          // risk: full request body or token in log — should be redacted
  alertOnAuthzFailureSpike: false,    // should alert if failure runtil exceeds threshold
  loggingConsideredSecure: false,     // should not expose internal error details to external systems
};
