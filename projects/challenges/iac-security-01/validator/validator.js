const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("public")) findings.push({ code: "missing-keyword-public", message: "Starter deve mencionar 'public' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("bucket")) findings.push({ code: "missing-keyword-bucket", message: "Starter deve mencionar 'bucket' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("bloquear")) findings.push({ code: "missing-keyword-bloquear", message: "Starter deve mencionar 'bloquear' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("acesso")) findings.push({ code: "missing-keyword-acesso", message: "Starter deve mencionar 'acesso' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("blico")) findings.push({ code: "missing-keyword-blico", message: "Starter deve mencionar 'blico' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-01", check: "starter-readme-keywords" },
  };
};
