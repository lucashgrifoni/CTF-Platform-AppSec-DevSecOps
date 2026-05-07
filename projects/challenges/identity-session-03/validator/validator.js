const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("jwt")) findings.push({ code: "missing-jwt-guidance", message: "Starter must mention JWT and the risks of insufficient validation.", severity: "high" });
  if (!readme.toLowerCase().includes("claims")) findings.push({ code: "missing-claims-guidance", message: "Starter must cover claims validation (iss/aud/exp).", severity: "critical" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Describe algorithm validation and required claims."] : [], details: { challengeId: "identity-session-03" } };
};
