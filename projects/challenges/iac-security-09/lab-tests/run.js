const path = require("node:path");

const change = (type, name, after, actions = ["create"]) => ({ address: `${type}.${name}`, type, name, change: { actions, after } });
const plan = (...changes) => ({ format_version: "1.2", resource_changes: changes });

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { evaluate } = require(path.join(workspacePath, "policy.cjs"));
  const found = p => { try { return evaluate(p); } catch { return null; } };
  const flags = (p, rule, address) => (found(p) ?? []).some(v => v.rule === rule && v.address === address);
  const cases = [
    { id: "public-read-write", title: "Block a bucket ACL of public-read-write", kind: "malicious",
      ok: flags(plan(change("aws_s3_bucket_acl", "site", { acl: "public-read-write" })), "s3-public-acl", "aws_s3_bucket_acl.site") },
    { id: "ebs", title: "Block an unencrypted EBS volume", kind: "malicious",
      ok: flags(plan(change("aws_ebs_volume", "data", { size: 50, encrypted: false })), "ebs-unencrypted", "aws_ebs_volume.data")
        && flags(plan(change("aws_ebs_volume", "data2", { size: 50 })), "ebs-unencrypted", "aws_ebs_volume.data2") },
    { id: "ssh-world", title: "Block SSH open to the internet, including inside a port range and over IPv6", kind: "malicious",
      ok: flags(plan(change("aws_security_group", "a", { ingress: [{ from_port: 0, to_port: 1024, protocol: "tcp", cidr_blocks: ["0.0.0.0/0"] }] })), "sg-admin-from-internet", "aws_security_group.a")
        && flags(plan(change("aws_security_group", "b", { ingress: [{ from_port: 22, to_port: 22, protocol: "tcp", ipv6_cidr_blocks: ["::/0"] }] })), "sg-admin-from-internet", "aws_security_group.b") },
    { id: "iam-star", title: "Block an IAM policy that allows every action", kind: "malicious",
      ok: flags(plan(change("aws_iam_policy", "ci", { policy: JSON.stringify({ Statement: [{ Effect: "Allow", Action: "*", Resource: "*" }] }) })), "iam-wildcard", "aws_iam_policy.ci")
        && flags(plan(change("aws_iam_role_policy", "ops", { policy: JSON.stringify({ Statement: [{ Effect: "Allow", Action: ["s3:GetObject", "iam:*"], Resource: "*" }] }) })), "iam-wildcard", "aws_iam_role_policy.ops") },
    { id: "update-counts", title: "Block a violation introduced by an update, not only a create", kind: "malicious",
      ok: flags(plan(change("aws_s3_bucket_acl", "docs", { acl: "public-read" }, ["update"])), "s3-public-acl", "aws_s3_bucket_acl.docs") },
    { id: "clean-plan", title: "A compliant plan has no violations", kind: "legitimate",
      ok: (found(plan(
        change("aws_s3_bucket_acl", "private", { acl: "private" }),
        change("aws_ebs_volume", "data", { size: 50, encrypted: true }),
        change("aws_security_group", "web", { ingress: [{ from_port: 443, to_port: 443, protocol: "tcp", cidr_blocks: ["0.0.0.0/0"] }, { from_port: 22, to_port: 22, protocol: "tcp", cidr_blocks: ["10.0.0.0/24"] }] }),
        change("aws_iam_policy", "reader", { policy: JSON.stringify({ Statement: [{ Effect: "Allow", Action: ["s3:GetObject"], Resource: "arn:aws:s3:::lab-docs/*" }] }) }),
      )) ?? [null]).length === 0 },
    { id: "deletes-ignored", title: "Deleting an old public bucket ACL is not a violation", kind: "legitimate",
      ok: (found(plan(change("aws_s3_bucket_acl", "old", null, ["delete"]))) ?? [null]).length === 0 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-09:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-09" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
