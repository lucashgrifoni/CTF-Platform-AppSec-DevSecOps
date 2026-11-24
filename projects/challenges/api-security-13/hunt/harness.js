const path = require("node:path");

// Discovery step: the player's request always runs as the regular staff account `u-alice`.
// The store is built in memory for each run; the token sits in one admin-only record.
function buildStore(token) {
  return {
    users: [
      { id: "u-rita", name: "Rita", role: "admin" },
      { id: "u-alice", name: "Alice", role: "user" },
      { id: "u-bruno", name: "Bruno", role: "user" },
    ],
    auditLog: [
      { at: "2026-11-20T09:12:00Z", actor: "u-rita", action: "password-policy-updated" },
      { at: "2026-11-21T16:40:00Z", actor: "u-rita", action: "vault-note", note: token },
      { at: "2026-11-22T08:05:00Z", actor: "u-bruno", action: "signed-in" },
    ],
  };
}

exports.run = function run({ targetDir, input, token }) {
  let request;
  try {
    request = JSON.parse(String(input));
  } catch {
    return { output: 'Send one JSON object, for example {"method": "GET", "path": "/me"}.' };
  }
  if (!request || typeof request !== "object" || Array.isArray(request)) {
    return { output: 'Send one JSON object, for example {"method": "GET", "path": "/me"}.' };
  }
  const { handleRequest } = require(path.join(targetDir, "router.cjs"));
  const response = handleRequest(buildStore(token), {
    as: "u-alice",
    method: String(request.method || "").toUpperCase(),
    path: String(request.path || ""),
  });
  return { output: JSON.stringify(response, null, 2) };
};
