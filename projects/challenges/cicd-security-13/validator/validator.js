const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const result = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    const findings = JSON.parse(result.toString("utf8"));
    return { ok: findings.length === 0, findings };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "high",
      message: "The local triage workflow could not be checked." }] };
  }
};
