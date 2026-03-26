const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secure")) findings.push({ code: "missing-keyword-secure", message: "Starter deve mencionar 'secure' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("prompt")) findings.push({ code: "missing-keyword-prompt", message: "Starter deve mencionar 'prompt' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("templates")) findings.push({ code: "missing-keyword-templates", message: "Starter deve mencionar 'templates' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-10", check: "starter-readme-keywords" },
  };
};
