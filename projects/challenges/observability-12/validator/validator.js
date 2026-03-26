const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("detection")) findings.push({ code: "missing-keyword-detection", message: "Starter deve mencionar 'detection' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter deve mencionar 'code' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("workflow")) findings.push({ code: "missing-keyword-workflow", message: "Starter deve mencionar 'workflow' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-12", check: "starter-readme-keywords" },
  };
};
