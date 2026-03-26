const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter deve mencionar 'secure' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("coding")) findings.push({ code: "missing-keyword-coding", message: "Starter deve mencionar 'coding' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("com")) findings.push({ code: "missing-keyword-com", message: "Starter deve mencionar 'com' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("guardrails")) findings.push({ code: "missing-keyword-guardrails", message: "Starter deve mencionar 'guardrails' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-05", check: "starter-readme-keywords" },
  };
};
