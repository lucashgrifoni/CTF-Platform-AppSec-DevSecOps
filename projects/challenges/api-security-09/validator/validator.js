const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("api")) findings.push({ code: "missing-keyword-api", message: "Starter deve mencionar 'api' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("schema")) findings.push({ code: "missing-keyword-schema", message: "Starter deve mencionar 'schema' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("drift")) findings.push({ code: "missing-keyword-drift", message: "Starter deve mencionar 'drift' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("contrato")) findings.push({ code: "missing-keyword-contrato", message: "Starter deve mencionar 'contrato' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("openapi")) findings.push({ code: "missing-keyword-openapi", message: "Starter deve mencionar 'openapi' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-09", check: "starter-readme-keywords" },
  };
};
