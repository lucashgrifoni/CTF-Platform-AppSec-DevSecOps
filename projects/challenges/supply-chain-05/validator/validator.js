const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("dependency")) findings.push({ code: "missing-keyword-dependency", message: "Starter deve mencionar 'dependency' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("confusion")) findings.push({ code: "missing-keyword-confusion", message: "Starter deve mencionar 'confusion' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("mitiga")) findings.push({ code: "missing-keyword-mitiga", message: "Starter deve mencionar 'mitiga' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-05", check: "starter-readme-keywords" },
  };
};
