/**
 * Lab-only: policy-as-code pack registered but no enforcement (educational).
 * Contrast with iac-security-09: fail CI on violations, versioned policy pack, gradual hardening.
 */

module.exports = {
  iacPolicyPackId: "educational-noop-pack-v0",
  policyAsCodeEngineEnabled: false,
  blockMergeOnPolicyViolation: false,
  policyPackPinnedVersion: null,
};
