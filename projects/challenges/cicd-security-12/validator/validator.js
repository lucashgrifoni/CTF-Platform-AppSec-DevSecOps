const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("release")) findings.push({ code: "missing-keyword-release", message: "Starter deve mencionar 'release' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("signing")) findings.push({ code: "missing-keyword-signing", message: "Starter deve mencionar 'signing' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("provenance")) findings.push({ code: "missing-keyword-provenance", message: "Starter deve mencionar 'provenance' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-12", check: "starter-readme-keywords" },
  };
};
