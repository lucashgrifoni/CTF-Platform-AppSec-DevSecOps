const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("mfa")) findings.push({ code: "missing-keyword-mfa", message: "Starter deve mencionar 'mfa' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("enforcement")) findings.push({ code: "missing-keyword-enforcement", message: "Starter deve mencionar 'enforcement' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("fallback")) findings.push({ code: "missing-keyword-fallback", message: "Starter deve mencionar 'fallback' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguro")) findings.push({ code: "missing-keyword-seguro", message: "Starter deve mencionar 'seguro' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-06", check: "starter-readme-keywords" },
  };
};
