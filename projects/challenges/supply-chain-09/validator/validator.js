const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("license")) findings.push({ code: "missing-keyword-license", message: "Starter deve mencionar 'license' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("policy")) findings.push({ code: "missing-keyword-policy", message: "Starter deve mencionar 'policy' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("allow")) findings.push({ code: "missing-keyword-allow", message: "Starter deve mencionar 'allow' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("deny")) findings.push({ code: "missing-keyword-deny", message: "Starter deve mencionar 'deny' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-09", check: "starter-readme-keywords" },
  };
};
