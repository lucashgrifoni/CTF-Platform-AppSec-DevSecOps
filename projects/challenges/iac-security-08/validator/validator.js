const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("terraform")) findings.push({ code: "missing-keyword-terraform", message: "Starter deve mencionar 'terraform' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("state")) findings.push({ code: "missing-keyword-state", message: "Starter deve mencionar 'state' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter deve mencionar 'secrets' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter deve mencionar 'hygiene' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-08", check: "starter-readme-keywords" },
  };
};
