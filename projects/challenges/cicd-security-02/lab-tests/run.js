const fs = require("node:fs");
const path = require("node:path");

// Same detection the static validator uses, so the two graders cannot disagree about the
// same workspace. They previously shared a copy-pasted rule that was wrong in both.
const { findExcessivePermissions, findSecretLogLeaks } = require("../validator/secretLogDetection");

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

  if (findExcessivePermissions(raw)) {
    findings.push({ code: "lab-permissions", message: "Excessive permissions still present.", severity: "high" });
  }

  for (const leak of findSecretLogLeaks(raw)) {
    findings.push({
      code: "lab-secrets-echo",
      message: `Line ${leak.line} still writes a credential to the build log: ${leak.text}`,
      severity: "critical",
    });
  }

  return { ok: findings.length === 0, findings };
}

module.exports = { runLabTests };
