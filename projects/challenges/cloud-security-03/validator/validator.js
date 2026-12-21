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
      message: "Check that trust-policy.json is valid JSON with a Statement list." }] };
  }
  return { ok: false, findings: [{ code: "cross-account-external-id", severity: "high",
    message: "Review the failed lab cases for trust-policy.json and keep the log collector able to assume the role." }] };
};
