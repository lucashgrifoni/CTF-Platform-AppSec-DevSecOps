// Policy check over a Terraform plan in JSON (`terraform show -json plan.out`).
// Returns violations: [{ rule, address }]. The pipeline blocks the apply when any is found.
const publicAcls = new Set(["public-read", "public-read-write", "authenticated-read"]);
const adminPorts = [22, 3389];

function statements(policy) {
  try {
    const doc = typeof policy === "string" ? JSON.parse(policy) : policy;
    return [].concat(doc?.Statement ?? []);
  } catch {
    return [{ Effect: "Allow", Action: "*", Resource: "*" }]; // unreadable policy: treat as the worst case
  }
}
const wildcard = value => [].concat(value ?? []).some(item => item === "*" || /^[a-z0-9-]+:\*$/i.test(item));

const rules = [
  ["s3-public-acl", change => change.type === "aws_s3_bucket_acl" && publicAcls.has(change.after.acl)],
  ["ebs-unencrypted", change => change.type === "aws_ebs_volume" && change.after.encrypted !== true],
  ["sg-admin-from-internet", change => change.type === "aws_security_group" && (change.after.ingress ?? []).some(rule =>
    [...(rule.cidr_blocks ?? []), ...(rule.ipv6_cidr_blocks ?? [])].some(cidr => cidr === "0.0.0.0/0" || cidr === "::/0")
    && adminPorts.some(port => (rule.protocol === "-1" || rule.protocol === "tcp") && rule.from_port <= port && port <= rule.to_port))],
  ["iam-wildcard", change => ["aws_iam_policy", "aws_iam_role_policy", "aws_iam_user_policy"].includes(change.type)
    && statements(change.after.policy).some(s => s.Effect === "Allow" && (wildcard(s.Action) || s.NotAction !== undefined))],
];

exports.evaluate = function evaluate(plan) {
  const violations = [];
  for (const entry of plan?.resource_changes ?? []) {
    const actions = entry.change?.actions ?? [];
    // Only what will exist after the apply matters: skip deletions and no-ops.
    if (!actions.includes("create") && !actions.includes("update")) continue;
    const change = { type: entry.type, after: entry.change?.after ?? {} };
    for (const [rule, test] of rules) if (test(change)) violations.push({ rule, address: entry.address });
  }
  return violations;
};
