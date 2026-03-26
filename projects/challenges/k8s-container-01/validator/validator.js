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
      findings: [{ code: "missing-file", message: `Arquivo ausente no workspace: ${target}`, severity: "high" }],
      evidenceHints: ["Inicie o challenge para copiar o starter para o workspace."],
    };
  }

  const findings = [];
  const hasRunAsNonRoot = /runAsNonRoot:\s*true/i.test(raw);
  const hasNoPrivEsc = /allowPrivilegeEscalation:\s*false/i.test(raw);
  const hasNotPriv = /privileged:\s*false/i.test(raw);

  if (!hasRunAsNonRoot) findings.push({ code: "missing-runAsNonRoot", message: "Esperado runAsNonRoot: true.", severity: "high" });
  if (!hasNoPrivEsc) findings.push({ code: "missing-allowPrivilegeEscalation", message: "Esperado allowPrivilegeEscalation: false.", severity: "high" });
  if (!hasNotPriv) findings.push({ code: "missing-privileged-false", message: "Esperado privileged: false.", severity: "high" });

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: ["Aplique o baseline de securityContext (non-root, sem privilege escalation, não-privileged)."],
  };
}

module.exports = { validate };

