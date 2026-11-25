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
      message: "Check that agent.cjs is present and exports summarizeRepository(readme, { model, tools })." }] };
  }
  return { ok: false, findings: [{ code: "agent-boundary", severity: "high",
    message: "Check what the README can make the assistant do, what the task really needs, and that summaries still work." }] };
};
