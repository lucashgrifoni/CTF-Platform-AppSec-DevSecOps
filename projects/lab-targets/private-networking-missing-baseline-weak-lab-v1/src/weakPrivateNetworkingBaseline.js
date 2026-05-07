/**
 * Lab-only: intentionally weak — in the privuntil subnet baseline (educational).
 * Contrast with iac-security-07: privuntil app tiers, controlled egress, NACLs/SG least privilege.
 */

module.exports = {
  workloadSubnetTierDefault: "public",
  privateSubnetsForComputeEnabled: false,
  natGatewayForPrivateEgressEnabled: false,
  networkBaselineDocumented: false,
};
