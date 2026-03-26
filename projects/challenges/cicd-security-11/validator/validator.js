const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("policies")) findings.push({ code: "missing-keyword-policies", message: "Starter deve mencionar 'policies' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter deve mencionar 'code' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter deve mencionar 'pack' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("educacional")) findings.push({ code: "missing-keyword-educacional", message: "Starter deve mencionar 'educacional' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-11", check: "starter-readme-keywords" },
  };
};
