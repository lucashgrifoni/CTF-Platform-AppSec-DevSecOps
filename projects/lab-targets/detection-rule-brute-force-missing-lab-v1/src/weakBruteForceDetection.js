/**
 * Lab-only: without detection rule for brute-force of login (educational).
 * Contrast with observability-03: add rule with failure threshold, time window, block/alert action.
 */

module.exports = {
  bruteForceDetectionEnabled: false,  // should be true
  failureThreshold: null,             // should be and.g. 5 failures in 60s
  windowSeconds: null,                // detection time window
  blockOnThreshold: false,            // should lock account / require CAPTCHA
  alertOnThreshold: false,            // should notify security team
  rule: null,                         // should be the structured detection rule definition
};
