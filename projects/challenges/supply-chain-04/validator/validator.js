const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "", "starter", "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("provenance")) findings.push({ code: "missing-keyword-provenance", message: "Starter deve mencionar 'provenance' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("build")) findings.push({ code: "missing-keyword-build", message: "Starter deve mencionar 'build' no contexto do desafio.", severity: "medium" });
  if (!readme.includes("attestation")) findings.push({ code: "missing-keyword-attestation", message: "Starter deve mencionar 'attestation' no contexto do desafio.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Atualize o starter README com contexto e mitigação do desafio."] : [],
    details: { challengeId: "supply-chain-04", check: "starter-readme-keywords" },
  };
};
