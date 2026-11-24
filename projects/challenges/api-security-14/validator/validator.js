const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    // Keep the player's module, its require cache and any prototype change outside the validator process.
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that preferences.cjs is present and exports updatePreferences and canReadAuditLog." }] };
  }
  return { ok: false, findings: [{ code: "unsafe-merge", severity: "high",
    message: "Check which keys the merge follows, where permissions are read from, and that ordinary updates still work." }] };
};
