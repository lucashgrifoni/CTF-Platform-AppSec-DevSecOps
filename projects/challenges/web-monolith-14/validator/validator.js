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
      message: "Check that importBackup.cjs is present and exports importBackup(entries, destination, disk)." }] };
  }
  return { ok: false, findings: [{ code: "archive-paths", severity: "high",
    message: "Check where each entry would be written, what happens to an archive with one bad entry, and that ordinary backups still restore." }] };
};
