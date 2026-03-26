const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("deserializa")) findings.push({ code: "missing-keyword-deserializa", message: "Starter deve mencionar 'deserializa' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("insegura")) findings.push({ code: "missing-keyword-insegura", message: "Starter deve mencionar 'insegura' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("type")) findings.push({ code: "missing-keyword-type", message: "Starter deve mencionar 'type' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("confusion")) findings.push({ code: "missing-keyword-confusion", message: "Starter deve mencionar 'confusion' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-09", check: "starter-readme-keywords" },
  };
};
