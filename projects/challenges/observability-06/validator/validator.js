const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("tamper")) findings.push({ code: "missing-keyword-tamper", message: "Starter deve mencionar 'tamper' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("evident")) findings.push({ code: "missing-keyword-evident", message: "Starter deve mencionar 'evident' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logs")) findings.push({ code: "missing-keyword-logs", message: "Starter deve mencionar 'logs' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "observability-06", check: "starter-readme-keywords" },
  };
};
