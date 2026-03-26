const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("build")) findings.push({ code: "missing-keyword-build", message: "Starter deve mencionar 'build' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("reproduc")) findings.push({ code: "missing-keyword-reproduc", message: "Starter deve mencionar 'reproduc' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("vel")) findings.push({ code: "missing-keyword-vel", message: "Starter deve mencionar 'vel' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter deve mencionar 'checks' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sicos")) findings.push({ code: "missing-keyword-sicos", message: "Starter deve mencionar 'sicos' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-09", check: "starter-readme-keywords" },
  };
};
