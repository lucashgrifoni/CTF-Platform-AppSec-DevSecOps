const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("private")) findings.push({ code: "missing-keyword-private", message: "Starter deve mencionar 'private' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("registry")) findings.push({ code: "missing-keyword-registry", message: "Starter deve mencionar 'registry' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter deve mencionar 'config' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("segura")) findings.push({ code: "missing-keyword-segura", message: "Starter deve mencionar 'segura' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-07", check: "starter-readme-keywords" },
  };
};
