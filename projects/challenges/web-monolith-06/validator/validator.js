const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("file")) findings.push({ code: "missing-keyword-file", message: "Starter deve mencionar 'file' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("upload")) findings.push({ code: "missing-keyword-upload", message: "Starter deve mencionar 'upload' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("valida")) findings.push({ code: "missing-keyword-valida", message: "Starter deve mencionar 'valida' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("armazenamento")) findings.push({ code: "missing-keyword-armazenamento", message: "Starter deve mencionar 'armazenamento' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguro")) findings.push({ code: "missing-keyword-seguro", message: "Starter deve mencionar 'seguro' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-06", check: "starter-readme-keywords" },
  };
};
