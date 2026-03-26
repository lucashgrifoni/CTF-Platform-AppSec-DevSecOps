const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("ssrf")) findings.push({ code: "missing-keyword-ssrf", message: "Starter deve mencionar 'ssrf' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("allowlist")) findings.push({ code: "missing-keyword-allowlist", message: "Starter deve mencionar 'allowlist' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("dns")) findings.push({ code: "missing-keyword-dns", message: "Starter deve mencionar 'dns' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("hardening")) findings.push({ code: "missing-keyword-hardening", message: "Starter deve mencionar 'hardening' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "web-monolith-04", check: "starter-readme-keywords" },
  };
};
