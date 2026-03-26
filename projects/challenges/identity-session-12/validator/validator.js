const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sso")) findings.push({ code: "missing-keyword-sso", message: "Starter deve mencionar 'sso' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("misconfig")) findings.push({ code: "missing-keyword-misconfig", message: "Starter deve mencionar 'misconfig' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("claims")) findings.push({ code: "missing-keyword-claims", message: "Starter deve mencionar 'claims' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("mapping")) findings.push({ code: "missing-keyword-mapping", message: "Starter deve mencionar 'mapping' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-12", check: "starter-readme-keywords" },
  };
};
