const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("checksum")) findings.push({ code: "missing-checksum-guidance", message: "Starter must guide on checksum generation and verification.", severity: "high" });
  if (!readme.toLowerCase().includes("integrity")) findings.push({ code: "missing-integrity-guidance", message: "Starter must cover artifact integrity in the pipeline.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Include a verify step in the pipeline before deploy."] : [], details: { challengeId: "cicd-security-04" } };
};
