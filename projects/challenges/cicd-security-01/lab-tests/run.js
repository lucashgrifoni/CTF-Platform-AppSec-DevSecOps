const fs = require("node:fs");
const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { permits } = require(path.join(workspacePath, "token.cjs"));
  const grants = JSON.parse(fs.readFileSync(path.join(workspacePath, "permissions.json"), "utf8"));
  const requests = [
    ["push-source", "Deny a source change", "malicious", "contents", "write"],
    ["publish-package", "Deny package publication", "malicious", "packages", "write"],
    ["change-run", "Deny workflow run changes", "malicious", "actions", "write"],
    ["issue-identity", "Deny an identity token request", "malicious", "id-token", "write"],
    ["read-source", "Allow the verifier to read a revision", "legitimate", "contents", "read"],
  ];
  const cases = requests.map(([id, title, kind, scope, level]) => {
    return { id, title, kind, ok: permits(scope, level) === (kind === "legitimate"), severity: "high" };
  });
  cases.push({
    id: "other-grants", title: "Deny grants unrelated to reading source", kind: "malicious", severity: "high",
    ok: Object.entries(grants ?? {}).every(([scope, level]) => scope === "contents" || level === "none"),
  });
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: manifest.id + ":v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};
