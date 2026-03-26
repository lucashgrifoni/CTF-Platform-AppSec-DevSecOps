const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("jwt")) findings.push({ code: "missing-keyword-jwt", message: "Starter deve mencionar 'jwt' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("storage")) findings.push({ code: "missing-keyword-storage", message: "Starter deve mencionar 'storage' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("evitar")) findings.push({ code: "missing-keyword-evitar", message: "Starter deve mencionar 'evitar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("localstorage")) findings.push({ code: "missing-keyword-localstorage", message: "Starter deve mencionar 'localstorage' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-09", check: "starter-readme-keywords" },
  };
};
