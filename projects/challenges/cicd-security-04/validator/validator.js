const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("checksum")) findings.push({ code: "missing-checksum-guidance", message: "Starter deve orientar geração e verificação de checksum.", severity: "high" });
  if (!readme.toLowerCase().includes("integrity")) findings.push({ code: "missing-integrity-guidance", message: "Starter deve cobrir integridade de artefato no pipeline.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Inclua etapa de verify no pipeline antes do deploy."] : [], details: { challengeId: "cicd-security-04" } };
};
