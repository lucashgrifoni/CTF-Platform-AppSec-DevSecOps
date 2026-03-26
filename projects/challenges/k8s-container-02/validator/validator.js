const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("image")) findings.push({ code: "missing-keyword-image", message: "Starter deve mencionar 'image' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("pinning")) findings.push({ code: "missing-keyword-pinning", message: "Starter deve mencionar 'pinning' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("tags")) findings.push({ code: "missing-keyword-tags", message: "Starter deve mencionar 'tags' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("digests")) findings.push({ code: "missing-keyword-digests", message: "Starter deve mencionar 'digests' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "k8s-container-02", check: "starter-readme-keywords" },
  };
};
