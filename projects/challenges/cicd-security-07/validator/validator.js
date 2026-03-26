const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("branch")) findings.push({ code: "missing-keyword-branch", message: "Starter deve mencionar 'branch' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("protections")) findings.push({ code: "missing-keyword-protections", message: "Starter deve mencionar 'protections' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("required")) findings.push({ code: "missing-keyword-required", message: "Starter deve mencionar 'required' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter deve mencionar 'checks' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-07", check: "starter-readme-keywords" },
  };
};
