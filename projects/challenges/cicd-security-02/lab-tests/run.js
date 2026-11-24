const fs = require("node:fs");
const path = require("node:path");
const { yaml } = require("playwright-core/lib/utilsBundle");
const { findExcessivePermissions, findSecretLogLeaks } = require("../validator/secretLogDetection");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const raw = fs.readFileSync(path.join(workspacePath, ".github", "workflows", "ci.yml"), "utf8");
  const workflow = yaml.parse(raw);
  const job = workflow?.jobs?.build;
  const permissions = job?.permissions ?? workflow?.permissions;
  function enabled(step) {
    return step && step.if !== false && !/^(?:false|\$\{\{\s*false\s*\}\})$/i.test(String(step.if).trim());
  }
  const steps = enabled(job) ? (job.steps ?? []).filter(enabled) : [];
  function permitsWrite(scope) {
    return permissions === "write-all" || permissions?.[scope] === "write";
  }

  const cases = [
    { id: "write-source", title: "Deny a request to write repository contents", kind: "malicious",
      ok: !permitsWrite("contents") && !findExcessivePermissions(raw), severity: "high" },
    { id: "write-issues", title: "Deny a request to modify an issue", kind: "malicious",
      ok: !permitsWrite("issues"), severity: "high" },
    { id: "publish-package", title: "Deny a request to publish a package", kind: "malicious",
      ok: !permitsWrite("packages"), severity: "high" },
    { id: "credential-output", title: "Keep direct credential references out of build output", kind: "malicious",
      ok: findSecretLogLeaks(raw).length === 0, severity: "critical" },
    { id: "read-build", title: "Allow checkout and a build step with read access", kind: "legitimate",
      ok: (permissions === "read-all" || permissions === "write-all" || ["read", "write"].includes(permissions?.contents))
        && steps.some(step => step.uses?.startsWith("actions/checkout@"))
        && steps.some(step => typeof step.run === "string" && step.run.trim().length > 0),
      severity: "high" },
  ];
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "cicd-security-02:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
