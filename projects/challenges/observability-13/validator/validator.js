const { execFileSync } = require("node:child_process");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 3000, maxBuffer: 8192, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    if (output.toString() === "pass") return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that auditLog.cjs is present and exports recordLogin(log, attempt)." }] };
  }
  return { ok: false, findings: [{ code: "log-record-integrity", severity: "medium",
    message: "Check how many records one attempt can produce, what characters reach the log, and that ordinary names stay readable." }] };
};
