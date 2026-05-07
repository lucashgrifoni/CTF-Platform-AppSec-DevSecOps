const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, "deployment.yaml");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [{ code: "missing-file", message: `File missing in workspace: ${target}`, severity: "high" }],
      evidenceHints: ["Start the challenge to copy the starter into the workspace."],
    };
  }

  const findings = [];
  const hasRunAsNonRoot = /runAsNonRoot:\s*true/i.test(raw);
  const hasNoPrivEsc = /allowPrivilegeEscalation:\s*false/i.test(raw);
  const hasNotPriv = /privileged:\s*false/i.test(raw);

  if (!hasRunAsNonRoot) findings.push({ code: "missing-runAsNonRoot", message: "Expected runAsNonRoot: true.", severity: "high" });
  if (!hasNoPrivEsc) findings.push({ code: "missing-allowPrivilegeEscalation", message: "Expected allowPrivilegeEscalation: false.", severity: "high" });
  if (!hasNotPriv) findings.push({ code: "missing-privileged-false", message: "Expected privileged: false.", severity: "high" });

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: ["Apply the securityContext baseline (non-root, no privilege escalation, not privileged)."],
  };
}

module.exports = { validate };

