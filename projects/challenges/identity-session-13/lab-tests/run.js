const crypto = require("node:crypto");
const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createResetService } = require(path.join(workspacePath, "reset.cjs"));
  const start = Date.parse("2026-11-24T09:00:00Z");
  const fresh = () => {
    const clock = { t: start };
    return { clock, service: createResetService({ now: () => clock.t }) };
  };
  const minutes = (n) => n * 60 * 1000;

  const examples = [
    ["same-second", "Give different tokens to two requests for the same account in the same second", "malicious", () => {
      const a = fresh().service.request("u-rita");
      const b = fresh().service.request("u-rita");
      return a !== b;
    }],
    ["not-derived", "Do not derive the token from the account and the time", "malicious", () => {
      const token = fresh().service.request("u-rita");
      const guess = crypto.createHash("sha256").update(`u-rita:${Math.floor(start / 1000)}`).digest("hex");
      return typeof token === "string" && token.length >= 22 && !guess.includes(token);
    }],
    ["single-use", "Refuse a link that was already used", "malicious", () => {
      const { service } = fresh();
      const token = service.request("u-alice");
      return service.confirm("u-alice", token) === true && service.confirm("u-alice", token) === false;
    }],
    ["expired", "Refuse a link opened after it expired", "malicious", () => {
      const { clock, service } = fresh();
      const token = service.request("u-alice");
      clock.t = start + minutes(61);
      return service.confirm("u-alice", token) === false;
    }],
    ["other-account", "Refuse one account's token for another account", "malicious", () => {
      const { service } = fresh();
      const token = service.request("u-alice");
      service.request("u-rita");
      return service.confirm("u-rita", token) === false;
    }],
    ["fresh-link", "Accept a link opened a few minutes after it was sent", "legitimate", () => {
      const { clock, service } = fresh();
      const token = service.request("u-alice");
      clock.t = start + minutes(5);
      return service.confirm("u-alice", token) === true;
    }],
    ["two-accounts", "Keep two accounts' pending links independent", "legitimate", () => {
      const { service } = fresh();
      const alice = service.request("u-alice");
      const rita = service.request("u-rita");
      return service.confirm("u-rita", rita) === true && service.confirm("u-alice", alice) === true;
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
    runnerId: "identity-session-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "identity-session-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
