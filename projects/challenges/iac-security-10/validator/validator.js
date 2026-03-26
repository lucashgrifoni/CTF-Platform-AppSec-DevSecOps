const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("tls")) findings.push({ code: "missing-keyword-tls", message: "Starter deve mencionar 'tls' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter deve mencionar 'config' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("min")) findings.push({ code: "missing-keyword-min", message: "Starter deve mencionar 'min' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("version")) findings.push({ code: "missing-keyword-version", message: "Starter deve mencionar 'version' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ciphers")) findings.push({ code: "missing-keyword-ciphers", message: "Starter deve mencionar 'ciphers' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "iac-security-10", check: "starter-readme-keywords" },
  };
};
