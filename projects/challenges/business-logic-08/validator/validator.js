const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("inventory")) findings.push({ code: "missing-keyword-inventory", message: "Starter deve mencionar 'inventory' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("abuse")) findings.push({ code: "missing-keyword-abuse", message: "Starter deve mencionar 'abuse' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("oversell")) findings.push({ code: "missing-keyword-oversell", message: "Starter deve mencionar 'oversell' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("prevention")) findings.push({ code: "missing-keyword-prevention", message: "Starter deve mencionar 'prevention' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-08", check: "starter-readme-keywords" },
  };
};
