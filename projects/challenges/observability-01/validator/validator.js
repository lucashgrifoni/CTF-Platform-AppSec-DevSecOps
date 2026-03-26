const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("log")) findings.push({ code: "missing-keyword-log", message: "Starter deve mencionar 'log' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("redaction")) findings.push({ code: "missing-keyword-redaction", message: "Starter deve mencionar 'redaction' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter deve mencionar 'secrets' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pii")) findings.push({ code: "missing-keyword-pii", message: "Starter deve mencionar 'pii' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-01", check: "starter-readme-keywords" },
  };
};
