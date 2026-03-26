const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("third")) findings.push({ code: "missing-keyword-third", message: "Starter deve mencionar 'third' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("party")) findings.push({ code: "missing-keyword-party", message: "Starter deve mencionar 'party' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("code")) findings.push({ code: "missing-keyword-code", message: "Starter deve mencionar 'code' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("review")) findings.push({ code: "missing-keyword-review", message: "Starter deve mencionar 'review' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("baseline")) findings.push({ code: "missing-keyword-baseline", message: "Starter deve mencionar 'baseline' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-11", check: "starter-readme-keywords" },
  };
};
