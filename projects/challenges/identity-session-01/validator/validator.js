const fs = require("node:fs");
const path = require("node:path");

exports.validate = function validate(workspacePath) {
  try {
    const raw = fs.readFileSync(path.join(workspacePath, "session.json"), "utf8");
    const policy = JSON.parse(raw);
    const ok = policy?.enabled === true && policy.path === "/account" && !policy.domain &&
      policy.httpOnly === true && policy.secure === true && policy.sameSite === "Strict";
    if (ok) return { ok: true, findings: [] };
  } catch {
    return { ok: false, findings: [{ code: "invalid-artifact", severity: "medium", message: "Restore a readable, valid session.json." }] };
  }
  return { ok: false, findings: [{ code: "cookie-policy", severity: "medium", message: "Check issuance, host, account path and protections for this first-party session." }] };
};
