const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("password")) findings.push({ code: "missing-keyword-password", message: "Starter deve mencionar 'password' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rate")) findings.push({ code: "missing-keyword-rate", message: "Starter deve mencionar 'rate' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("limits")) findings.push({ code: "missing-keyword-limits", message: "Starter deve mencionar 'limits' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-07", check: "starter-readme-keywords" },
  };
};
