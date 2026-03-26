const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("lockfile")) findings.push({ code: "missing-keyword-lockfile", message: "Starter deve mencionar 'lockfile' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hygiene")) findings.push({ code: "missing-keyword-hygiene", message: "Starter deve mencionar 'hygiene' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("updates")) findings.push({ code: "missing-keyword-updates", message: "Starter deve mencionar 'updates' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguros")) findings.push({ code: "missing-keyword-seguros", message: "Starter deve mencionar 'seguros' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-01", check: "starter-readme-keywords" },
  };
};
