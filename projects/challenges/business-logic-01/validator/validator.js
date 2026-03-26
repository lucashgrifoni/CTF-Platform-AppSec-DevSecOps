const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("race")) findings.push({ code: "missing-keyword-race", message: "Starter deve mencionar 'race' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("condition")) findings.push({ code: "missing-keyword-condition", message: "Starter deve mencionar 'condition' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("double")) findings.push({ code: "missing-keyword-double", message: "Starter deve mencionar 'double' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("spend")) findings.push({ code: "missing-keyword-spend", message: "Starter deve mencionar 'spend' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "business-logic-01", check: "starter-readme-keywords" },
  };
};
