const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "high",
      message: "Check that sharing.json is valid JSON with accountSettings, snapshots and images as described in the briefing." }] };
  }
  return { ok: false, findings: [{ code: "snapshot-public-sharing", severity: "high",
    message: "Review the failed lab cases for sharing.json and keep the backup and dev accounts able to do their jobs." }] };
};
