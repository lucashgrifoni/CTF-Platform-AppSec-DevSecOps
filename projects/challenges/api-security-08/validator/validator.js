const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("cors")) findings.push({ code: "missing-keyword-cors", message: "Starter deve mencionar 'cors' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("seguro")) findings.push({ code: "missing-keyword-seguro", message: "Starter deve mencionar 'seguro' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("origins")) findings.push({ code: "missing-keyword-origins", message: "Starter deve mencionar 'origins' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter deve mencionar 'allowlist' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-08", check: "starter-readme-keywords" },
  };
};
