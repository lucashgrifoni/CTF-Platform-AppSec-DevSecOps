const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter deve mencionar 'logging' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguro")) findings.push({ code: "missing-keyword-seguro", message: "Starter deve mencionar 'seguro' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("requests")) findings.push({ code: "missing-keyword-requests", message: "Starter deve mencionar 'requests' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("responses")) findings.push({ code: "missing-keyword-responses", message: "Starter deve mencionar 'responses' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-10", check: "starter-readme-keywords" },
  };
};
