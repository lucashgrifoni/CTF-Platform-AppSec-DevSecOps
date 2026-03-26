const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("integrity")) findings.push({ code: "missing-keyword-integrity", message: "Starter deve mencionar 'integrity' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("signature")) findings.push({ code: "missing-keyword-signature", message: "Starter deve mencionar 'signature' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("verification")) findings.push({ code: "missing-keyword-verification", message: "Starter deve mencionar 'verification' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-08", check: "starter-readme-keywords" },
  };
};
