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
      message: "limits.cjs could not be loaded, or the lab could not run against it." }] };
  }
  return { ok: false, findings: [{ code: "llm-consumption-limits", severity: "high",
    message: "The chat endpoint or the agent loop still lets one caller consume the model without limits." }] };
};
