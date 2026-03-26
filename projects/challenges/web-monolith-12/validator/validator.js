const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("depend")) findings.push({ code: "missing-keyword-depend", message: "Starter deve mencionar 'depend' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ncia")) findings.push({ code: "missing-keyword-ncia", message: "Starter deve mencionar 'ncia' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("vulner")) findings.push({ code: "missing-keyword-vulner", message: "Starter deve mencionar 'vulner' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("vel")) findings.push({ code: "missing-keyword-vel", message: "Starter deve mencionar 'vel' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("triage")) findings.push({ code: "missing-keyword-triage", message: "Starter deve mencionar 'triage' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("patch")) findings.push({ code: "missing-keyword-patch", message: "Starter deve mencionar 'patch' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-12", check: "starter-readme-keywords" },
  };
};
