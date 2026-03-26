const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("review")) findings.push({ code: "missing-keyword-review", message: "Starter deve mencionar 'review' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("depend")) findings.push({ code: "missing-keyword-depend", message: "Starter deve mencionar 'depend' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ncias")) findings.push({ code: "missing-keyword-ncias", message: "Starter deve mencionar 'ncias' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pack")) findings.push({ code: "missing-keyword-pack", message: "Starter deve mencionar 'pack' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-06", check: "starter-readme-keywords" },
  };
};
