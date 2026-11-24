const fs = require("node:fs");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const raw = fs.readFileSync(path.join(workspacePath, "writable-fields.json"), "utf8");
    const fields = JSON.parse(raw);
    const ok = Array.isArray(fields) && fields.includes("name") && fields.every(key => key === "name");
    if (ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium", message: "Restore a readable, valid writable-fields.json." }] };
  }
  return { ok: false, findings: [{ code: "profile-write-scope", severity: "medium", message: "Limit profile updates to the editable display name." }] };
};
