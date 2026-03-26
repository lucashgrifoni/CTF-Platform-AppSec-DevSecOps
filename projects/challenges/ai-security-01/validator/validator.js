const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("prompt")) findings.push({ code: "missing-keyword-prompt", message: "Starter deve mencionar 'prompt' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter deve mencionar 'hygiene' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("evitar")) findings.push({ code: "missing-keyword-evitar", message: "Starter deve mencionar 'evitar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("leakage")) findings.push({ code: "missing-keyword-leakage", message: "Starter deve mencionar 'leakage' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter deve mencionar 'secrets' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-01", check: "starter-readme-keywords" },
  };
};
