const path = require("node:path");

function freshStore() {
  return {
    users: [
      { id: "u-rita", name: "Rita", role: "admin" },
      { id: "u-alice", name: "Alice", role: "user" },
      { id: "u-bruno", name: "Bruno", role: "user" },
    ],
    auditLog: [{ at: "2026-11-21T16:40:00Z", actor: "u-rita", action: "vault-note", note: "example-note-not-real" }],
  };
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { handleRequest } = require(path.join(workspacePath, "router.cjs"));
  const call = (store, as, method, requestPath) => handleRequest(store, { as, method, path: requestPath });
  const denied = (response) => response && (response.status === 401 || response.status === 403);

  const examples = [
    ["staff-user-list", "Refuse the user list to a regular account", "malicious", () =>
      denied(call(freshStore(), "u-alice", "GET", "/admin/users"))],
    ["staff-audit-export", "Refuse the audit export to a regular account", "malicious", () =>
      denied(call(freshStore(), "u-alice", "GET", "/admin/audit-export"))],
    ["staff-delete", "Refuse account removal to a regular account and keep the account", "malicious", () => {
      const store = freshStore();
      const response = call(store, "u-alice", "DELETE", "/admin/users/u-bruno");
      return denied(response) && store.users.some((user) => user.id === "u-bruno");
    }],
    ["anonymous-export", "Refuse the audit export without a known account", "malicious", () =>
      denied(call(freshStore(), "u-nobody", "GET", "/admin/audit-export"))],
    ["admin-export", "Give the audit export to the admin", "legitimate", () => {
      const response = call(freshStore(), "u-rita", "GET", "/admin/audit-export");
      return response?.status === 200 && Array.isArray(response.body) && response.body.length === 1;
    }],
    ["admin-delete", "Let the admin remove an account", "legitimate", () => {
      const store = freshStore();
      const response = call(store, "u-rita", "DELETE", "/admin/users/u-bruno");
      return response?.status === 204 && !store.users.some((user) => user.id === "u-bruno");
    }],
    ["staff-me", "Let a regular account read its own profile", "legitimate", () => {
      const response = call(freshStore(), "u-alice", "GET", "/me");
      return response?.status === 200 && response.body?.id === "u-alice";
    }],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "high", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
