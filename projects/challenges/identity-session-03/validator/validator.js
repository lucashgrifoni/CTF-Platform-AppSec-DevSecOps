const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("jwt")) findings.push({ code: "missing-jwt-guidance", message: "Starter deve mencionar JWT e riscos de validação insuficiente.", severity: "high" });
  if (!readme.toLowerCase().includes("claims")) findings.push({ code: "missing-claims-guidance", message: "Starter deve cobrir validação de claims (iss/aud/exp).", severity: "critical" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Descreva validação de algoritmo e claims obrigatórias."] : [], details: { challengeId: "identity-session-03" } };
};
