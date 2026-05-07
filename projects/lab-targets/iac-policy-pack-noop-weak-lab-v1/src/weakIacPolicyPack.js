/**
 * Lab-only: policy-the-code pack registered but in the enforcement (educational).
 * Contrast with iac-security-09: fail CI on violations, versioned policy pack, gradual hardening.
 */

module.exports = {
  iacPolicyPackId: "educational-noop-pack-v0",
  policyAsCodeEngineEnabled: false,
  blockMergeOnPolicyViolation: false,
  policyPackPinnedVersion: null,
};
