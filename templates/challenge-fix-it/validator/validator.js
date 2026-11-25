const fs = require("node:fs");
const path = require("node:path");

// Check the workspace artifact here. The isolated lab runner exercises its behavior.
exports.validate = function validate(workspacePath) {
  const file = path.join(workspacePath, "score.cjs");
  const ok = fs.statSync(file, { throwIfNoEntry: false })?.isFile() === true;
  return {
    ok,
    findings: ok ? [] : [{ code: "score-module-missing", severity: "low", message: "Restore score.cjs in the workspace." }],
  };
};
