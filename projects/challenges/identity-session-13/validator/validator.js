const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    // Keep the player's module and its require cache outside the validator process.
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that reset.cjs is present and exports createResetService({ now })." }] };
  }
  return { ok: false, findings: [{ code: "reset-token-policy", severity: "high",
    message: "Check how tokens are made, how long they live, how often they work, and that fresh links still work." }] };
};
