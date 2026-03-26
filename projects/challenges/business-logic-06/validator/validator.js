const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("fraud")) findings.push({ code: "missing-keyword-fraud", message: "Starter deve mencionar 'fraud' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("signals")) findings.push({ code: "missing-keyword-signals", message: "Starter deve mencionar 'signals' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("detec")) findings.push({ code: "missing-keyword-detec", message: "Starter deve mencionar 'detec' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-06", check: "starter-readme-keywords" },
  };
};
