const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("dast")) findings.push({ code: "missing-keyword-dast", message: "Starter deve mencionar 'dast' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ambiente")) findings.push({ code: "missing-keyword-ambiente", message: "Starter deve mencionar 'ambiente' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("local")) findings.push({ code: "missing-keyword-local", message: "Starter deve mencionar 'local' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("lab")) findings.push({ code: "missing-keyword-lab", message: "Starter deve mencionar 'lab' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("only")) findings.push({ code: "missing-keyword-only", message: "Starter deve mencionar 'only' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-10", check: "starter-readme-keywords" },
  };
};
