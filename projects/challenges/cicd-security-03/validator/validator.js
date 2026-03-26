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

  if (!readme.toLowerCase().includes("dependency")) {
    findings.push({
      code: "missing-dependency-guidance",
      message: "Starter deve orientar risco de dependências vulneráveis no pipeline.",
      severity: "medium",
    });
  }
  if (!readme.toLowerCase().includes("gate")) {
    findings.push({
      code: "missing-gate-guidance",
      message: "Starter deve orientar gate proporcional no CI para findings críticos.",
      severity: "medium",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Descreva critérios de bloqueio e exceção controlada no pipeline."] : [],
    details: { challengeId: "cicd-security-03", check: "starter-readme-guidance" },
  };
};
