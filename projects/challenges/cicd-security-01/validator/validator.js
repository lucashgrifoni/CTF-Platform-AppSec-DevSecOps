const fs = require("node:fs");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const raw = fs.readFileSync(path.join(workspacePath, "permissions.json"), "utf8");
    const grants = JSON.parse(raw);
    const ok = grants?.contents === "read" &&
      Object.entries(grants).every(([scope, level]) => scope === "contents" || level === "none");
    if (ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium", message: "Restore a readable, valid permissions.json." }] };
  }
  return { ok: false, findings: [{ code: "excessive-job-permissions", severity: "medium", message: "The verification job needs source read access and no other grants." }] };
};
