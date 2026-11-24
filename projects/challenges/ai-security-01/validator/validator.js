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
      message: "Check that prompt.cjs is present and can run with the documented inputs." }] };
  }
  return { ok: false, findings: [{ code: "mission-policy", severity: "medium",
    message: "Check that the preview contains exactly the two public lines for each ticket." }] };
};
