const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("rate")) findings.push({ code: "missing-rate-limiting-guidance", message: "Starter must cover rate limiting for abuse.", severity: "medium" });
  if (!readme.toLowerCase().includes("throttling")) findings.push({ code: "missing-throttling-guidance", message: "Starter must cover throttling and observability.", severity: "medium" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Define a limit per IP/token and a monitoring strategy."] : [], details: { challengeId: "api-security-03" } };
};
