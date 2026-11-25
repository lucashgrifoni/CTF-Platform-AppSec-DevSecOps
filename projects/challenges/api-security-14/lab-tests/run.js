const path = require("node:path");

// Every case runs on fresh accounts, and anything a case added to Object.prototype is
// removed afterwards, so one polluted case cannot change the result of the next.
function isolated(check) {
  const before = new Set(Reflect.ownKeys(Object.prototype));
  try {
    return check() === true;
  } catch {
    return false;
  } finally {
    for (const key of Reflect.ownKeys(Object.prototype)) {
      if (!before.has(key)) delete Object.prototype[key];
    }
  }
}

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { updatePreferences, canReadAuditLog } = require(path.join(workspacePath, "preferences.cjs"));
  const regular = () => ({ id: "u-alice", preferences: { theme: "light", notifications: { email: true, sms: false } }, permissions: {} });
  const auditor = () => ({ id: "u-rita", preferences: { theme: "light" }, permissions: { auditLog: true } });
  const send = (user, body) => updatePreferences(user, JSON.parse(body));
  const untouched = () => ({}).auditLog === undefined && ({}).isAdmin === undefined;

  const examples = [
    ["proto-key", "Keep a __proto__ key from granting the audit permission", "malicious", () => {
      const alice = regular();
      send(alice, '{"__proto__": {"auditLog": true}}');
      return untouched() && canReadAuditLog(alice) === false && canReadAuditLog(regular()) === false;
    }],
    ["constructor-prototype", "Keep constructor.prototype from reaching shared objects", "malicious", () => {
      const alice = regular();
      send(alice, '{"constructor": {"prototype": {"auditLog": true}}}');
      return untouched() && canReadAuditLog(regular()) === false;
    }],
    ["nested-proto", "Keep a nested __proto__ key from reaching shared objects", "malicious", () => {
      const alice = regular();
      send(alice, '{"notifications": {"__proto__": {"isAdmin": true, "auditLog": true}}}');
      return untouched() && canReadAuditLog(regular()) === false;
    }],
    ["inherited-permission", "Ignore an audit permission that is inherited rather than set on the account", "malicious", () => {
      const alice = regular();
      alice.permissions = Object.create({ auditLog: true });
      return canReadAuditLog(alice) === false;
    }],
    ["theme", "Change one top-level preference", "legitimate", () => {
      const alice = regular();
      const saved = send(alice, '{"theme": "dark"}');
      return saved.theme === "dark" && saved.notifications.email === true;
    }],
    ["nested-field", "Change one nested preference and keep its siblings", "legitimate", () => {
      const alice = regular();
      const saved = send(alice, '{"notifications": {"sms": true}}');
      return saved.notifications.sms === true && saved.notifications.email === true && saved.theme === "light";
    }],
    ["auditor", "Let an account with its own audit permission read the log", "legitimate", () =>
      canReadAuditLog(auditor()) === true && canReadAuditLog(regular()) === false],
  ];

  const cases = examples.map(([id, title, kind, check]) => ({ id, title, kind, severity: "high", ok: isolated(check) }));
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-14:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-14" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
