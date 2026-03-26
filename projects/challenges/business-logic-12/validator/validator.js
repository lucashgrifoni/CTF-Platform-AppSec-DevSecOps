const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("negative")) findings.push({ code: "missing-keyword-negative", message: "Starter deve mencionar 'negative' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("testing")) findings.push({ code: "missing-keyword-testing", message: "Starter deve mencionar 'testing' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("abuse")) findings.push({ code: "missing-keyword-abuse", message: "Starter deve mencionar 'abuse' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("cases")) findings.push({ code: "missing-keyword-cases", message: "Starter deve mencionar 'cases' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter deve mencionar 'pack' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-12", check: "starter-readme-keywords" },
  };
};
