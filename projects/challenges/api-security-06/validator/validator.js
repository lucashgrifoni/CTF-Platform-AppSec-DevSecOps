const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("excessive")) findings.push({ code: "missing-keyword-excessive", message: "Starter deve mencionar 'excessive' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("data")) findings.push({ code: "missing-keyword-data", message: "Starter deve mencionar 'data' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("exposure")) findings.push({ code: "missing-keyword-exposure", message: "Starter deve mencionar 'exposure' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-06", check: "starter-readme-keywords" },
  };
};
