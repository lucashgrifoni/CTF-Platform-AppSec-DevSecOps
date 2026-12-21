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
      message: "Check that developer-policy.json is valid JSON with a Statement list." }] };
  }
  return { ok: false, findings: [{ code: "passrole-escalation", severity: "high",
    message: "Review the failed lab cases for developer-policy.json and keep the developer able to deploy dev functions with the dev execution role." }] };
};
