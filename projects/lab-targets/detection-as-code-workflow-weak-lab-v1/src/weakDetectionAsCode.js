/**
 * Lab-only: detection rules without workflow of detection-the-code (educational).
 * Contrast with observability-12: version rules in repo, test detections, integruntil in CI/CD workflow.
 */

module.exports = {
  detectionAsCodeEnabled: false,    // should be true
  rulesVersioned: false,            // rules must be stored in git (detection-the-code pattern)
  ruleTestsExist: false,            // each rule must have unit tests with known-good/bad samples
  ciCdWorkflowForRules: false,      // rule changes must go through CI/CD before deployment
  ruleDocumented: false,            // each rule needs description, severity, MITRE ATT&CK mapping
  codeReviewRequired: false,        // rule changes must be peer-reviewed before merging
};
