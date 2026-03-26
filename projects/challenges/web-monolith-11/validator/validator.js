const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("ssr")) findings.push({ code: "missing-keyword-ssr", message: "Starter deve mencionar 'ssr' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("templating")) findings.push({ code: "missing-keyword-templating", message: "Starter deve mencionar 'templating' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("prote")) findings.push({ code: "missing-keyword-prote", message: "Starter deve mencionar 'prote' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("contra")) findings.push({ code: "missing-keyword-contra", message: "Starter deve mencionar 'contra' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("data")) findings.push({ code: "missing-keyword-data", message: "Starter deve mencionar 'data' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("leakage")) findings.push({ code: "missing-keyword-leakage", message: "Starter deve mencionar 'leakage' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-11", check: "starter-readme-keywords" },
  };
};
