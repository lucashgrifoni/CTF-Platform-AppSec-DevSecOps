const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("idempot")) findings.push({ code: "missing-keyword-idempot", message: "Starter deve mencionar 'idempot' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ncia")) findings.push({ code: "missing-keyword-ncia", message: "Starter deve mencionar 'ncia' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("replay")) findings.push({ code: "missing-keyword-replay", message: "Starter deve mencionar 'replay' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("protection")) findings.push({ code: "missing-keyword-protection", message: "Starter deve mencionar 'protection' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-07", check: "starter-readme-keywords" },
  };
};
