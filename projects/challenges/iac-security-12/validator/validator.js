const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("breakglass")) findings.push({ code: "missing-keyword-breakglass", message: "Starter deve mencionar 'breakglass' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("acesso")) findings.push({ code: "missing-keyword-acesso", message: "Starter deve mencionar 'acesso' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("emergencial")) findings.push({ code: "missing-keyword-emergencial", message: "Starter deve mencionar 'emergencial' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguro")) findings.push({ code: "missing-keyword-seguro", message: "Starter deve mencionar 'seguro' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-12", check: "starter-readme-keywords" },
  };
};
