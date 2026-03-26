const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("oidc")) findings.push({ code: "missing-keyword-oidc", message: "Starter deve mencionar 'oidc' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter deve mencionar 'tokens' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("curta")) findings.push({ code: "missing-keyword-curta", message: "Starter deve mencionar 'curta' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("dura")) findings.push({ code: "missing-keyword-dura", message: "Starter deve mencionar 'dura' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-08", check: "starter-readme-keywords" },
  };
};
