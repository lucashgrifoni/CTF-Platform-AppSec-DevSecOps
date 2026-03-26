const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("pod")) findings.push({ code: "missing-keyword-pod", message: "Starter deve mencionar 'pod' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("security")) findings.push({ code: "missing-keyword-security", message: "Starter deve mencionar 'security' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("privileged")) findings.push({ code: "missing-keyword-privileged", message: "Starter deve mencionar 'privileged' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hostpath")) findings.push({ code: "missing-keyword-hostpath", message: "Starter deve mencionar 'hostpath' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-05", check: "starter-readme-keywords" },
  };
};
