const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("csrf")) findings.push({ code: "missing-keyword-csrf", message: "Starter deve mencionar 'csrf' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sess")) findings.push({ code: "missing-keyword-sess", message: "Starter deve mencionar 'sess' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("double")) findings.push({ code: "missing-keyword-double", message: "Starter deve mencionar 'double' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("submit")) findings.push({ code: "missing-keyword-submit", message: "Starter deve mencionar 'submit' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter deve mencionar 'tokens' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-05", check: "starter-readme-keywords" },
  };
};
