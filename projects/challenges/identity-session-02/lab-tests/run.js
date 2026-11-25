const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { completeLoginWithSession } = require(path.join(workspacePath, "session.cjs"));
  const denied = { ok: false };
  const examples = [
    ["refused", "Refused credentials grant no session", "malicious", "guest-a", false, "reserved-b", denied],
    ["collision", "Refuse a reservation equal to the guest ID", "malicious", "guest-a", true, "guest-a", denied],
    ["missing", "Refuse a missing reservation", "malicious", "guest-a", true, null, denied],
    ["empty", "Refuse a blank reservation", "malicious", "guest-a", true, " ", denied],
    ["renew", "Install the reserved ID and retire the guest ID", "legitimate", "guest-b", true, "reserved-c",
      { ok: true, sessionId: "reserved-c", retire: "guest-b" }],
    ["first-login", "Issue a session when there is no guest ID", "legitimate", null, true, "reserved-d",
      { ok: true, sessionId: "reserved-d", retire: null }],
  ];
  const cases = examples.map(([id, title, kind, previous, accepted, reserved, expected]) => ({
    id, title, kind, severity: "high",
    ok: isDeepStrictEqual(completeLoginWithSession(previous, accepted, reserved), expected),
  }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "identity-session-02:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-02" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
