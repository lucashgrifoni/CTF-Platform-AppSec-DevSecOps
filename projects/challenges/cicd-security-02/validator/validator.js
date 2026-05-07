const fs = require("node:fs");
const path = require("node:path");

function validate(workspacePath) {
  const target = path.join(workspacePath, ".github", "workflows", "ci.yml");
  let raw = "";
  try {
    raw = fs.readFileSync(target, "utf8");
  } catch {
    return {
      ok: false,
      findings: [{ code: "missing-file", message: `File missing in workspace: ${target}`, severity: "high" }],
      evidenceHints: ["Start the challenge to copy the starter into the workspace."],
    };
  }

  const findings = [];
  if (/permissions:\s*write-all/i.test(raw) || /contents:\s*write/i.test(raw)) {
    findings.push({
      code: "excessive-permissions",
      message: "Excessive permissions detected (write-all or contents: write). Reduce to least privilege.",
      severity: "high",
    });
  }

  if (/secrets\./i.test(raw) && /echo/i.test(raw)) {
    findings.push({
      code: "secret-in-logs",
      message: "Reference to secrets in log/echo commands detected. Do not expose secrets in logs.",
      severity: "critical",
    });
  }

  return {
    ok: findings.length === 0,
    findings,
    evidenceHints: [
      "Permissions must be minimal (e.g., contents: read).",
      "Never log secrets (even masked) in workflows.",
    ],
  };
}

module.exports = { validate };

