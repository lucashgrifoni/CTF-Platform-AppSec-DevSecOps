const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("uso")) findings.push({ code: "missing-keyword-uso", message: "Starter deve mencionar 'uso' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sdlc")) findings.push({ code: "missing-keyword-sdlc", message: "Starter deve mencionar 'sdlc' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-03", check: "starter-readme-keywords" },
  };
};
