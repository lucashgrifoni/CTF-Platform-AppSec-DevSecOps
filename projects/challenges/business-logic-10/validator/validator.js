const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("business")) findings.push({ code: "missing-keyword-business", message: "Starter deve mencionar 'business' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("invariants")) findings.push({ code: "missing-keyword-invariants", message: "Starter deve mencionar 'invariants' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("consistency")) findings.push({ code: "missing-keyword-consistency", message: "Starter deve mencionar 'consistency' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("validation")) findings.push({ code: "missing-keyword-validation", message: "Starter deve mencionar 'validation' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-10", check: "starter-readme-keywords" },
  };
};
