const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("admission")) findings.push({ code: "missing-keyword-admission", message: "Starter deve mencionar 'admission' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("controls")) findings.push({ code: "missing-keyword-controls", message: "Starter deve mencionar 'controls' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("policies")) findings.push({ code: "missing-keyword-policies", message: "Starter deve mencionar 'policies' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("sicas")) findings.push({ code: "missing-keyword-sicas", message: "Starter deve mencionar 'sicas' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-06", check: "starter-readme-keywords" },
  };
};
