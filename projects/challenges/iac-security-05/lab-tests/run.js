const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { detectDrift } = require(path.join(workspacePath, "drift.cjs"));
  const desired = () => ({
    "aws_security_group.web": { name: "web", ingress: [{ port: 443, cidr: "0.0.0.0/0" }, { port: 80, cidr: "0.0.0.0/0" }], tags: { owner: "platform" } },
    "aws_s3_bucket.logs": { bucket: "lab-logs", versioning: { enabled: true }, last_modified: "2026-12-01T10:00:00Z" },
  });
  const run = mutate => {
    const actual = desired();
    mutate(actual);
    try { return detectDrift(desired(), actual); } catch { return null; }
  };
  const has = (found, address, kind, pathPrefix) => Array.isArray(found)
    && found.some(f => f.address === address && f.kind === kind && (pathPrefix === undefined || String(f.path ?? "").startsWith(pathPrefix)));
  const cases = [
    { id: "manual-rule", title: "Detect an SSH rule added by hand in the console", kind: "malicious",
      ok: has(run(a => a["aws_security_group.web"].ingress.push({ port: 22, cidr: "0.0.0.0/0" })), "aws_security_group.web", "changed", "ingress") },
    { id: "nested-change", title: "Detect versioning switched off on the log bucket", kind: "malicious",
      ok: has(run(a => { a["aws_s3_bucket.logs"].versioning.enabled = false; }), "aws_s3_bucket.logs", "changed", "versioning") },
    { id: "deleted", title: "Detect a managed resource deleted outside Terraform", kind: "malicious",
      ok: has(run(a => { delete a["aws_s3_bucket.logs"]; }), "aws_s3_bucket.logs", "missing") },
    { id: "unmanaged", title: "Detect a resource created outside Terraform", kind: "malicious",
      ok: has(run(a => { a["aws_iam_user.backdoor"] = { name: "svc-temp" }; }), "aws_iam_user.backdoor", "unmanaged") },
    { id: "removed-tag", title: "Detect a tag removed by hand", kind: "malicious",
      ok: has(run(a => { delete a["aws_security_group.web"].tags.owner; }), "aws_security_group.web", "changed", "tags") },
    { id: "no-drift", title: "Report nothing when the cloud matches", kind: "legitimate", ok: run(() => {})?.length === 0 },
    { id: "order-and-volatile", title: "Ignore rule order and provider-managed timestamps", kind: "legitimate",
      ok: run(a => { a["aws_security_group.web"].ingress.reverse(); a["aws_s3_bucket.logs"].last_modified = "2026-12-09T08:00:00Z"; })?.length === 0 },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "iac-security-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "iac-security-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
