const fs = require("node:fs/promises");
const path = require("node:path");

async function safeRead(filePath) {
  try {
    return await fs.readFile(filePath, "utf8");
  } catch {
    return "";
  }
}

module.exports.validate = async function validate(workspacePath) {
  const target = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];

  if (!target.toLowerCase().includes("encoding")) {
    findings.push({
      code: "missing-context-output-encoding",
      message: "README do starter deve orientar encoding por contexto para reduzir XSS/reflected injection.",
      severity: "medium",
    });
  }

  if (!target.toLowerCase().includes("template")) {
    findings.push({
      code: "missing-template-safety-guidance",
      message: "README do starter deve mencionar práticas seguras de templating (escape por default).",
      severity: "low",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length
      ? ["Descreva qual contexto de saída exige encoding e qual mecanismo de escape deve ser aplicado."]
      : [],
    details: {
      challengeId: "web-monolith-02",
      check: "starter-readme-guidance",
    },
  };
};
