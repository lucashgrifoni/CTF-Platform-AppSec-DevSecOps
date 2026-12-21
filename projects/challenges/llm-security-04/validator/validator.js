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
      message: "Check that memory.cjs loads and exports createMemory() returning the five methods described in the briefing." }] };
  }
  return { ok: false, findings: [{ code: "chat-memory-isolation", severity: "high",
    message: "Review the failed lab cases for memory.cjs: each user may reach only their own conversations and cached answers, and their own multi-turn history must keep working." }] };
};
