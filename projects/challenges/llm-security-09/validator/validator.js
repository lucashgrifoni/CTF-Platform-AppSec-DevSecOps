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
      message: "applySuggestion.cjs could not be loaded, or the lab could not run against it." }] };
  }
  return { ok: false, findings: [{ code: "llm-suggested-package", severity: "high",
    message: "A package the model suggested is still installed without being on the approved list at its approved version." }] };
};
