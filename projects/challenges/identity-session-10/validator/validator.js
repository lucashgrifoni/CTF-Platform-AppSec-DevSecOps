const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("audit")) findings.push({ code: "missing-keyword-audit", message: "Starter deve mencionar 'audit' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("trail")) findings.push({ code: "missing-keyword-trail", message: "Starter deve mencionar 'trail' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("autentica")) findings.push({ code: "missing-keyword-autentica", message: "Starter deve mencionar 'autentica' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-10", check: "starter-readme-keywords" },
  };
};
