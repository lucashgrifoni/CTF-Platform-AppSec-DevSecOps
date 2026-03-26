const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter deve mencionar 'code' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("review")) findings.push({ code: "missing-keyword-review", message: "Starter deve mencionar 'review' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("triage")) findings.push({ code: "missing-keyword-triage", message: "Starter deve mencionar 'triage' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("explic")) findings.push({ code: "missing-keyword-explic", message: "Starter deve mencionar 'explic' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("vel")) findings.push({ code: "missing-keyword-vel", message: "Starter deve mencionar 'vel' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-02", check: "starter-readme-keywords" },
  };
};
