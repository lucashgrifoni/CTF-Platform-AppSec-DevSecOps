const fs = require("node:fs/promises");
const path = require("node:path");
async function safeRead(filePath) { try { return await fs.readFile(filePath, "utf8"); } catch { return ""; } }
module.exports.validate = async function validate(workspacePath) {
  const readme = (await safeRead(path.join(workspacePath || "",  "README.md"))).toLowerCase();
  const findings = [];
  if (!readme.includes("audit")) findings.push({ code: "missing-keyword-audit", message: "Starter must mention 'audit' in the challenge context.", severity: "medium" });
  if (!readme.includes("logging")) findings.push({ code: "missing-keyword-logging", message: "Starter must mention 'logging' in the challenge context.", severity: "medium" });
  if (!readme.includes("event")) findings.push({ code: "missing-keyword-event", message: "Starter must mention 'event' in the challenge context.", severity: "medium" });
  if (!readme.includes("critic")) findings.push({ code: "missing-keyword-critic", message: "Starter must mention 'critic' in the challenge context.", severity: "medium" });
  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: findings.length ? ["Update the starter README with the challenge context and mitigation."] : [],
    details: { challengeId: "observability-02", check: "starter-readme-keywords" },
  };
};
