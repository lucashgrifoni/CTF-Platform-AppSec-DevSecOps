/**
 * Lab-only: intentionally weak — no private subnet baseline (educational).
 * Contrast with iac-security-07: private app tiers, controlled egress, NACLs/SG least privilege.
 */

module.exports = {
  workloadSubnetTierDefault: "public",
  privateSubnetsForComputeEnabled: false,
  natGatewayForPrivateEgressEnabled: false,
  networkBaselineDocumented: false,
};
