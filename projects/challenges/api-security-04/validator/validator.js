const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("broken")) findings.push({ code: "missing-keyword-broken", message: "Starter deve mencionar 'broken' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("authentication")) findings.push({ code: "missing-keyword-authentication", message: "Starter deve mencionar 'authentication' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("token")) findings.push({ code: "missing-keyword-token", message: "Starter deve mencionar 'token' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("handling")) findings.push({ code: "missing-keyword-handling", message: "Starter deve mencionar 'handling' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-04", check: "starter-readme-keywords" },
  };
};
