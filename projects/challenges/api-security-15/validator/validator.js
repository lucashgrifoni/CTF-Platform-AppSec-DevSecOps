const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    // The lab runs each hostile input in its own process with a short limit; allow time for those.
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 12000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that validateEmail.cjs is present and exports isValidEmail(address)." }] };
  }
  return { ok: false, findings: [{ code: "regex-cost", severity: "medium",
    message: "Check how long the check takes for unusual inputs, and that ordinary addresses are still accepted." }] };
};
