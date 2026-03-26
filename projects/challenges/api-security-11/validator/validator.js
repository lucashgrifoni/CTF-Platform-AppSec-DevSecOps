const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("security")) findings.push({ code: "missing-keyword-security", message: "Starter deve mencionar 'security' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("headers")) findings.push({ code: "missing-keyword-headers", message: "Starter deve mencionar 'headers' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("para")) findings.push({ code: "missing-keyword-para", message: "Starter deve mencionar 'para' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("apis")) findings.push({ code: "missing-keyword-apis", message: "Starter deve mencionar 'apis' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("cache")) findings.push({ code: "missing-keyword-cache", message: "Starter deve mencionar 'cache' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("store")) findings.push({ code: "missing-keyword-store", message: "Starter deve mencionar 'store' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "api-security-11", check: "starter-readme-keywords" },
  };
};
