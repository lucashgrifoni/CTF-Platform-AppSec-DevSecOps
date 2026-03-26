const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("threat")) findings.push({ code: "missing-keyword-threat", message: "Starter deve mencionar 'threat' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("modeling")) findings.push({ code: "missing-keyword-modeling", message: "Starter deve mencionar 'modeling' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("requirements")) findings.push({ code: "missing-keyword-requirements", message: "Starter deve mencionar 'requirements' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-08", check: "starter-readme-keywords" },
  };
};
