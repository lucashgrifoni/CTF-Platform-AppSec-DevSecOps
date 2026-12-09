const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    // Keep the player's files and any module cache outside the validator process.
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 5000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that admin.cjs is present, exports createAdmin(users, audit, clock) and runs without errors." }] };
  }
  return { ok: false, findings: [{ code: "mission-policy", severity: "high",
    message: "Check which admin actions and denied attempts reach the audit trail, and with which fields." }] };
};
