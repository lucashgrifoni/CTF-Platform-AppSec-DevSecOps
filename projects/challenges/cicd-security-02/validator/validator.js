const fs = require("node:fs");
const path = require("node:path");

const { findExcessivePermissions, findSecretLogLeaks } = require("./secretLogDetection");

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
  if (findExcessivePermissions(raw)) {
    findings.push({
      code: "excessive-permissions",
      message: "Excessive permissions detected (write-all or contents: write). Reduce to least privilege.",
      severity: "high",
    });
  }

  // See secretLogDetection.js for why this is no longer two substring tests over the file.
  for (const leak of findSecretLogLeaks(raw)) {
    findings.push({
      code: "secret-in-logs",
      message:
        `Line ${leak.line} writes a credential to the build log: ${leak.text}. ` +
        "Anyone who can read the run log can read the value — note that `github.token` is the " +
        "same credential as `secrets.GITHUB_TOKEN`.",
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
