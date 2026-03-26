const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, ".github", "workflows", "ci.yml");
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
  if (/permissions:\s*write-all/i.test(raw) || /contents:\s*write/i.test(raw)) {
    findings.push({
      code: "excessive-permissions",
      message: "Permissões excessivas detectadas (write-all ou contents: write). Reduza para least privilege.",
      severity: "high",
    });
  }

  if (/secrets\./i.test(raw) && /echo/i.test(raw)) {
    findings.push({
      code: "secret-in-logs",
      message: "Referência a secrets em comandos de log/echo detectada. Não exponha secrets em logs.",
      severity: "critical",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: [
      "Permissões devem ser mínimas (ex.: contents: read).",
      "Nunca logue secrets (mesmo mascarados) em workflows.",
    ],
  };
}

module.exports = { validate };

