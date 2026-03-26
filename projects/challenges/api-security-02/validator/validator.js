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
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];

  if (!readme.toLowerCase().includes("mass assignment")) {
    findings.push({
      code: "missing-mass-assignment-guidance",
      message: "Starter deve orientar risco de mass assignment e impacto em campos sensíveis.",
      severity: "medium",
    });
  }

  if (!readme.toLowerCase().includes("schema")) {
    findings.push({
      code: "missing-schema-validation-guidance",
      message: "Starter deve orientar validação de schema e allowlist de campos.",
      severity: "high",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Descreva os campos permitidos e quais devem ser negados por default."] : [],
    details: { challengeId: "api-security-02", check: "starter-readme-guidance" },
  };
};
