const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("secrets")) findings.push({ code: "missing-keyword-secrets", message: "Starter deve mencionar 'secrets' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("k8s")) findings.push({ code: "missing-keyword-k8s", message: "Starter deve mencionar 'k8s' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("evitar")) findings.push({ code: "missing-keyword-evitar", message: "Starter deve mencionar 'evitar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("env")) findings.push({ code: "missing-keyword-env", message: "Starter deve mencionar 'env' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("var")) findings.push({ code: "missing-keyword-var", message: "Starter deve mencionar 'var' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-07", check: "starter-readme-keywords" },
  };
};
