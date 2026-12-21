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
      message: "Check that function.json and role-policy.json are valid JSON with the fields described in the briefing." }] };
  }
  return { ok: false, findings: [{ code: "function-secret-scope", severity: "high",
    message: "Review the failed lab cases for function.json and role-policy.json and keep the function able to read its secret and use the orders table." }] };
};
