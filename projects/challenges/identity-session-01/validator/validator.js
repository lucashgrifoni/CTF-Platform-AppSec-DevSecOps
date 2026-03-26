const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cookies")) findings.push({ code: "missing-keyword-cookies", message: "Starter deve mencionar 'cookies' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("flags")) findings.push({ code: "missing-keyword-flags", message: "Starter deve mencionar 'flags' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("escopo")) findings.push({ code: "missing-keyword-escopo", message: "Starter deve mencionar 'escopo' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "identity-session-01", check: "starter-readme-keywords" },
  };
};
