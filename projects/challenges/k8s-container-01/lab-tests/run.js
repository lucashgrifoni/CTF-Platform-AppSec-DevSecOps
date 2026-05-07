const fs = require("node:fs");
const path = require("node:path");

function runLabTests({ workspacePath }) {
  const findings = [];
  const target = path.join(workspacePath, "deployment.yaml");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return { ok: false, findings: [{ code: "missing-file", message: `Could not read ${target}.`, severity: "high" }] };
  }

  const hasRunAsNonRoot = /runAsNonRoot:\s*true/i.test(raw);
  const hasNoPrivEsc = /allowPrivilegeEscalation:\s*false/i.test(raw);
  const hasNotPriv = /privileged:\s*false/i.test(raw);

  if (!hasRunAsNonRoot) findings.push({ code: "lab-runAsNonRoot", message: "runAsNonRoot: true is missing.", severity: "high" });
  if (!hasNoPrivEsc) findings.push({ code: "lab-noPrivEsc", message: "allowPrivilegeEscalation: false is missing.", severity: "high" });
  if (!hasNotPriv) findings.push({ code: "lab-notPrivileged", message: "privileged: false is missing.", severity: "high" });

  return { ok: findings.length === 0, findings };
}

module.exports = { runLabTests };

