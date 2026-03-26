const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("oauth")) findings.push({ code: "missing-keyword-oauth", message: "Starter deve mencionar 'oauth' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("redirect")) findings.push({ code: "missing-keyword-redirect", message: "Starter deve mencionar 'redirect' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("uri")) findings.push({ code: "missing-keyword-uri", message: "Starter deve mencionar 'uri' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter deve mencionar 'allowlist' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-08", check: "starter-readme-keywords" },
  };
};
