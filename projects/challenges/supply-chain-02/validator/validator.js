const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("typosquatting")) findings.push({ code: "missing-keyword-typosquatting", message: "Starter deve mencionar 'typosquatting' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("detec")) findings.push({ code: "missing-keyword-detec", message: "Starter deve mencionar 'detec' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("preven")) findings.push({ code: "missing-keyword-preven", message: "Starter deve mencionar 'preven' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-02", check: "starter-readme-keywords" },
  };
};
