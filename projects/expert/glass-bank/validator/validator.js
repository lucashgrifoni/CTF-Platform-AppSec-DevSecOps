const { execFileSync } = require("node:child_process");
const path = require("node:path");

// Runs the lab test in a separate node process and turns each failing link into a finding,
// without saying how to fix it.
exports.validate = function validate(workspacePath) {
  let result;
  try {
    const output = execFileSync(process.execPath, [require.resolve("../lab-tests/run"), path.resolve(workspacePath)], {
      env: {}, timeout: 8000, maxBuffer: 64 * 1024, windowsHide: true, stdio: ["ignore", "pipe", "pipe"],
    });
    result = JSON.parse(output.toString());
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium",
      message: "Check that the bank's modules in src/, build.json and public/ are present and load." }] };
  }
  if (result.ok) return { ok: true, findings: [] };
  return {
    ok: false,
    findings: result.failing.map((title) => ({ code: "glass-bank-link", severity: "high", message: title })),
  };
};
