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
      message: "Check that instance.json is valid JSON and preview.cjs exports fetchPreview." }] };
  }
  return { ok: false, findings: [{ code: "imds-token-ssrf", severity: "high",
    message: "Review the failed lab cases for instance.json and preview.cjs and keep public previews and the SDK token flow working." }] };
};
