const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("data")) findings.push({ code: "missing-keyword-data", message: "Starter deve mencionar 'data' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("governance")) findings.push({ code: "missing-keyword-governance", message: "Starter deve mencionar 'governance' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("classifica")) findings.push({ code: "missing-keyword-classifica", message: "Starter deve mencionar 'classifica' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("redaction")) findings.push({ code: "missing-keyword-redaction", message: "Starter deve mencionar 'redaction' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-06", check: "starter-readme-keywords" },
  };
};
