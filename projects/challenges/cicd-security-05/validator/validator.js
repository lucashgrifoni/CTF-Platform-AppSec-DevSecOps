const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("runner")) findings.push({ code: "missing-keyword-runner", message: "Starter deve mencionar 'runner' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hardening")) findings.push({ code: "missing-keyword-hardening", message: "Starter deve mencionar 'hardening' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-05", check: "starter-readme-keywords" },
  };
};
