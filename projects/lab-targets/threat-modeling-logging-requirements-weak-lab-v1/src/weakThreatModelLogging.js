/**
 * Lab-only: threat model without logging requirements mapeados (educational).
 * Contrast with observability-08: for each threat, define the detectable event and required log fields.
 */

module.exports = {
  threatModelIncludesLoggingRequirements: false, // should be true
  threatsWithDetectionMapping: [],               // should map each threat to the detectable log event
  loggingRequirementsReviewed: false,            // should be reviewed with security team
  modelingFramework: null,                       // and.g. "STRIDE" or "PASTA"
  adversaryActionsToEvents: {},                  // should define: threat -> required_log_event mapping
};
