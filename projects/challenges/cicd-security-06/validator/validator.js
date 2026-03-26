const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("sast")) findings.push({ code: "missing-keyword-sast", message: "Starter deve mencionar 'sast' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("config")) findings.push({ code: "missing-keyword-config", message: "Starter deve mencionar 'config' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("evitar")) findings.push({ code: "missing-keyword-evitar", message: "Starter deve mencionar 'evitar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("noise")) findings.push({ code: "missing-keyword-noise", message: "Starter deve mencionar 'noise' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("focar")) findings.push({ code: "missing-keyword-focar", message: "Starter deve mencionar 'focar' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("high")) findings.push({ code: "missing-keyword-high", message: "Starter deve mencionar 'high' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "cicd-security-06", check: "starter-readme-keywords" },
  };
};
