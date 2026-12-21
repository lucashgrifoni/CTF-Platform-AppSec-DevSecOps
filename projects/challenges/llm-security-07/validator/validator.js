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
      message: "Check that render.cjs loads and exports renderAnswer(markdown) as described in the briefing." }] };
  }
  return { ok: false, findings: [{ code: "markdown-image-exfil", severity: "high",
    message: "Review the failed lab cases for render.cjs: no image may load from outside https://cdn.lab.test/, all text must be escaped, and ordinary answers must render exactly as documented." }] };
};
