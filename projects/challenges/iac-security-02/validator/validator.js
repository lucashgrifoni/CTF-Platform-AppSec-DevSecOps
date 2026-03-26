const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, "main.tf");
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
  if (raw.includes("0.0.0.0/0") || raw.includes("::/0")) {
    findings.push({
      code: "open-ingress",
      message: "Ingress aberto detectado (0.0.0.0/0 ou ::/0). Restrinja CIDR conforme o cenário.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: ["Evite exposição ampla; aplique least privilege em CIDRs e portas."],
  };
}

module.exports = { validate };

