const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter deve mencionar 'code' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("para")) findings.push({ code: "missing-keyword-para", message: "Starter deve mencionar 'para' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("iac")) findings.push({ code: "missing-keyword-iac", message: "Starter deve mencionar 'iac' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter deve mencionar 'pack' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-09", check: "starter-readme-keywords" },
  };
};
