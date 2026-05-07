const fs = require("node:fs");
const path = require("node:path");

function runLabTests({ workspacePath }) {
  const findings = [];
  const target = path.join(workspacePath, ".github", "workflows", "ci.yml");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [{ code: "missing-file", message: `Could not read ${target}.`, severity: "high" }],
    };
  }

  if (/permissions:\s*write-all/i.test(raw) || /contents:\s*write/i.test(raw)) {
    findings.push({ code: "lab-permissions", message: "Excessive permissions still present.", severity: "high" });
  }
  if (/secrets\./i.test(raw) && /echo/i.test(raw)) {
    findings.push({ code: "lab-secrets-echo", message: "Secrets are still referenced in logs/echo.", severity: "critical" });
  }

  return { ok: findings.length === 0, findings };
}

module.exports = { runLabTests };

