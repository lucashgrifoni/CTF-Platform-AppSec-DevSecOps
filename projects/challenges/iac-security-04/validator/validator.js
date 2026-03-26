const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("iam")) findings.push({ code: "missing-keyword-iam", message: "Starter deve mencionar 'iam' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("wildcard")) findings.push({ code: "missing-keyword-wildcard", message: "Starter deve mencionar 'wildcard' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("actions")) findings.push({ code: "missing-keyword-actions", message: "Starter deve mencionar 'actions' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-04", check: "starter-readme-keywords" },
  };
};
