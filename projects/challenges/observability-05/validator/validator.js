const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("structured")) findings.push({ code: "missing-keyword-structured", message: "Starter deve mencionar 'structured' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("correlation")) findings.push({ code: "missing-keyword-correlation", message: "Starter deve mencionar 'correlation' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ids")) findings.push({ code: "missing-keyword-ids", message: "Starter deve mencionar 'ids' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-05", check: "starter-readme-keywords" },
  };
};
