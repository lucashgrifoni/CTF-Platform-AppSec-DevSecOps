// Policy check over a Terraform plan in JSON (`terraform show -json plan.out`).
// Returns violations: [{ rule, address }]. The pipeline blocks the apply when any is found.
exports.evaluate = function evaluate(plan) {
  const violations = [];
  for (const change of plan.resource_changes ?? []) {
    const after = change.change?.after ?? {};
    if (change.type === "aws_s3_bucket_acl" && after.acl === "public-read") {
      violations.push({ rule: "s3-public-acl", address: change.address });
    }
  }
  return violations;
};
