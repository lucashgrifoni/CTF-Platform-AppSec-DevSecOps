const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("container")) findings.push({ code: "missing-keyword-container", message: "Starter deve mencionar 'container' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("scanning")) findings.push({ code: "missing-keyword-scanning", message: "Starter deve mencionar 'scanning' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("gate")) findings.push({ code: "missing-keyword-gate", message: "Starter deve mencionar 'gate' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-09", check: "starter-readme-keywords" },
  };
};
