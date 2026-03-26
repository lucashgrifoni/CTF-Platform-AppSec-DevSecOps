const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("alert")) findings.push({ code: "missing-keyword-alert", message: "Starter deve mencionar 'alert' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("fatigue")) findings.push({ code: "missing-keyword-fatigue", message: "Starter deve mencionar 'fatigue' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tuning")) findings.push({ code: "missing-keyword-tuning", message: "Starter deve mencionar 'tuning' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-04", check: "starter-readme-keywords" },
  };
};
