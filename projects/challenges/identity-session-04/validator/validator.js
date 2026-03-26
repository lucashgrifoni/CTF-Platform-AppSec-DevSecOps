const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("logout")) findings.push({ code: "missing-keyword-logout", message: "Starter deve mencionar 'logout' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("revoga")) findings.push({ code: "missing-keyword-revoga", message: "Starter deve mencionar 'revoga' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("refresh")) findings.push({ code: "missing-keyword-refresh", message: "Starter deve mencionar 'refresh' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter deve mencionar 'tokens' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-04", check: "starter-readme-keywords" },
  };
};
