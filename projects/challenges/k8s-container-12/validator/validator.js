const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cluster")) findings.push({ code: "missing-keyword-cluster", message: "Starter deve mencionar 'cluster' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("cis")) findings.push({ code: "missing-keyword-cis", message: "Starter deve mencionar 'cis' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("inspired")) findings.push({ code: "missing-keyword-inspired", message: "Starter deve mencionar 'inspired' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("checks")) findings.push({ code: "missing-keyword-checks", message: "Starter deve mencionar 'checks' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-12", check: "starter-readme-keywords" },
  };
};
