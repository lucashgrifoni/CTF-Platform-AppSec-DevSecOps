const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("detection")) findings.push({ code: "missing-keyword-detection", message: "Starter deve mencionar 'detection' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rule")) findings.push({ code: "missing-keyword-rule", message: "Starter deve mencionar 'rule' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("brute")) findings.push({ code: "missing-keyword-brute", message: "Starter deve mencionar 'brute' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("force")) findings.push({ code: "missing-keyword-force", message: "Starter deve mencionar 'force' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-03", check: "starter-readme-keywords" },
  };
};
