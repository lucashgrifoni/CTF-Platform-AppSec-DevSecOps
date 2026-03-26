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
  if (!readme.toLowerCase().includes("xss")) findings.push({ code: "missing-xss-guidance", message: "Starter deve mencionar cenário de reflected XSS.", severity: "high" });
  if (!readme.toLowerCase().includes("regression")) findings.push({ code: "missing-regression-guidance", message: "Starter deve incluir orientação de teste de regressão anti-XSS.", severity: "medium" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Descreva payload de teste e mitigação aplicada."] : [], details: { challengeId: "web-monolith-03" } };
};
