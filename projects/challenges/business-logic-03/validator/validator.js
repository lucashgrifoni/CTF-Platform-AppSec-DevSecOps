const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = await safeRead(path.join(workspacePath || "",  "README.md"));
  const findings = [];
  if (!readme.toLowerCase().includes("workflow")) findings.push({ code: "missing-workflow-guidance", message: "Starter must cover workflow bypass.", severity: "high" });
  if (!readme.toLowerCase().includes("state machine")) findings.push({ code: "missing-state-machine-guidance", message: "Starter must mention a server-side state machine.", severity: "high" });
  return { ok: findings.length === 0, findings, evidenceHints: findings.length ? ["Describe the mandatory preconditions for each step."] : [], details: { challengeId: "business-logic-03" } };
};
