const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("device")) findings.push({ code: "missing-keyword-device", message: "Starter deve mencionar 'device' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("session")) findings.push({ code: "missing-keyword-session", message: "Starter deve mencionar 'session' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("management")) findings.push({ code: "missing-keyword-management", message: "Starter deve mencionar 'management' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-11", check: "starter-readme-keywords" },
  };
};
