const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("human")) findings.push({ code: "missing-keyword-human", message: "Starter deve mencionar 'human' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("the")) findings.push({ code: "missing-keyword-the", message: "Starter deve mencionar 'the' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("loop")) findings.push({ code: "missing-keyword-loop", message: "Starter deve mencionar 'loop' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("approvals")) findings.push({ code: "missing-keyword-approvals", message: "Starter deve mencionar 'approvals' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("logs")) findings.push({ code: "missing-keyword-logs", message: "Starter deve mencionar 'logs' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-08", check: "starter-readme-keywords" },
  };
};
