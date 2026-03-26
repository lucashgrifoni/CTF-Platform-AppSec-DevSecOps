const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, "lib", "orders.js");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [
        { code: "missing-file", message: `Arquivo ausente no workspace: ${target}`, severity: "high" },
      ],
      evidenceHints: ["Inicie o challenge para copiar o starter para o workspace."],
    };
  }

  const findings = [];
  const hasInsecureToggle = /ALLOW_INSECURE_BOLA\s*=\s*true/.test(raw);
  const hasOwnershipCheck = /order\.userId\s*!==\s*String\(\s*userId\s*\)/.test(raw) || /order\.userId\s*!==\s*userId/.test(raw);

  if (hasInsecureToggle) {
    findings.push({
      code: "insecure-toggle",
      message: "Toggle inseguro ALLOW_INSECURE_BOLA ainda está ativo (true). Remova ou desative.",
      severity: "high",
    });
  }

  if (!hasOwnershipCheck) {
    findings.push({
      code: "missing-ownership-check",
      message: "Esperado check de ownership (ex.: order.userId === userId) antes de retornar o pedido.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: [
      "BOLA é ausência de autorização no nível do objeto (ownership).",
      "Evite bypass/toggles inseguros de debug em paths de autorização.",
    ],
  };
}

module.exports = { validate };

