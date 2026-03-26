const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "", "starter", "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("rate")) findings.push({ code: "missing-rate-limiting-guidance", message: "Starter deve cobrir rate limiting para abuso.", severity: "medium" });
  if (!readme.toLowerCase().includes("throttling")) findings.push({ code: "missing-throttling-guidance", message: "Starter deve cobrir throttling e observabilidade.", severity: "medium" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Defina limite por IP/token e estratégia de monitoramento."] : [], details: { challengeId: "api-security-03" } };
};
