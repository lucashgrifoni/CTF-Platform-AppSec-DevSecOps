const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("model")) findings.push({ code: "missing-keyword-model", message: "Starter deve mencionar 'model' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("output")) findings.push({ code: "missing-keyword-output", message: "Starter deve mencionar 'output' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("injection")) findings.push({ code: "missing-keyword-injection", message: "Starter deve mencionar 'injection' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sanitiza")) findings.push({ code: "missing-keyword-sanitiza", message: "Starter deve mencionar 'sanitiza' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "ai-security-07", check: "starter-readme-keywords" },
  };
};
