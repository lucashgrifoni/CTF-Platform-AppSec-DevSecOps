const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("k8s")) findings.push({ code: "missing-keyword-k8s", message: "Starter deve mencionar 'k8s' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("rbac")) findings.push({ code: "missing-keyword-rbac", message: "Starter deve mencionar 'rbac' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("least")) findings.push({ code: "missing-keyword-least", message: "Starter deve mencionar 'least' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("privilege")) findings.push({ code: "missing-keyword-privilege", message: "Starter deve mencionar 'privilege' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-03", check: "starter-readme-keywords" },
  };
};
