const path = require("node:path");

// Discovery step: the input is the JSON body of PATCH /me/preferences sent by `u-alice`,
// a regular account. The server then serves GET /audit-log for the same account.
exports.run = function run({ targetDir, input, token }) {
  let patch;
  try {
    patch = JSON.parse(String(input));
  } catch {
    return { output: 'Send one JSON object, for example {"theme": "dark"}.' };
  }
  if (!patch || typeof patch !== "object" || Array.isArray(patch)) {
    return { output: 'Send one JSON object, for example {"theme": "dark"}.' };
  }
  const { updatePreferences, canReadAuditLog } = require(path.join(targetDir, "preferences.cjs"));
  const alice = {
    id: "u-alice",
    preferences: { theme: "light", notifications: { email: true, sms: false } },
    permissions: {},
  };
  const auditLog = [
    { at: "2026-11-21T10:02:00Z", actor: "u-rita", action: "export-customers" },
    { at: "2026-11-22T17:45:00Z", actor: "u-rita", action: "backup-passphrase-set", note: token },
  ];

  let preferences;
  try {
    preferences = updatePreferences(alice, patch);
  } catch {
    return { output: "PATCH /me/preferences -> 400" };
  }
  const audit = canReadAuditLog(alice) ? { status: 200, body: auditLog } : { status: 403, body: { error: "not allowed" } };
  return {
    output: JSON.stringify({ "PATCH /me/preferences": { status: 200, body: preferences }, "GET /audit-log": audit }, null, 2),
  };
};
