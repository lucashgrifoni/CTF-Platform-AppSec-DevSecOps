const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("serviceaccounts")) findings.push({ code: "missing-keyword-serviceaccounts", message: "Starter deve mencionar 'serviceaccounts' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("automount")) findings.push({ code: "missing-keyword-automount", message: "Starter deve mencionar 'automount' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tokens")) findings.push({ code: "missing-keyword-tokens", message: "Starter deve mencionar 'tokens' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-10", check: "starter-readme-keywords" },
  };
};
