const fs = require("node:fs");
const path = require("node:path");

function runLabTests({ workspacePath }) {
  const findings = [];
  const target = path.join(workspacePath, "main.tf");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return { ok: false, findings: [{ code: "missing-file", message: `Não foi possível ler ${target}.`, severity: "high" }] };
  }

  if (raw.includes("0.0.0.0/0") || raw.includes("::/0")) {
    findings.push({ code: "lab-open-ingress", message: "Ainda existe ingress aberto (0.0.0.0/0 ou ::/0).", severity: "high" });
  }

  return { ok: findings.length === 0, findings };
}

module.exports = { runLabTests };

