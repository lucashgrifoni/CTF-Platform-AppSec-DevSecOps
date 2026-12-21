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
      message: "Check that bucket-cors.json is valid JSON: an array of rules with the fields described in the briefing." }] };
  }
  return { ok: false, findings: [{ code: "bucket-cors-origins", severity: "high",
    message: "Review the failed lab cases for bucket-cors.json and keep the web app's GET and PUT requests working." }] };
};
