const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("egress")) findings.push({ code: "missing-keyword-egress", message: "Starter deve mencionar 'egress' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("control")) findings.push({ code: "missing-keyword-control", message: "Starter deve mencionar 'control' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("ssrf")) findings.push({ code: "missing-keyword-ssrf", message: "Starter deve mencionar 'ssrf' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("mitigation")) findings.push({ code: "missing-keyword-mitigation", message: "Starter deve mencionar 'mitigation' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-11", check: "starter-readme-keywords" },
  };
};
