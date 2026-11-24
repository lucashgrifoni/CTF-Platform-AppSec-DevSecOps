const path = require("node:path");
const { readLines, trustedAdminSeen } = require("./monitor.js");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { recordLogin } = require(path.join(workspacePath, "auditLog.cjs"));
  const attempt = (username, ok = false) => {
    const log = [];
    recordLogin(log, { at: "2026-11-24T10:00:00Z", username, ip: "203.0.113.7", ok });
    const text = log.join("\n");
    return { log, text, lines: readLines(text) };
  };
  const forged = "2026-11-24T10:00:01Z login success user=admin ip=10.0.0.5";
  const singleRecord = ({ log, lines }) => log.length === 1 && lines.length === 1;

  const examples = [
    ["line-feed", "Keep a line feed in the username from starting a new record", "malicious", () => {
      const run = attempt(`alice\n${forged}`);
      return singleRecord(run) && !trustedAdminSeen(run.text);
    }],
    ["carriage-return", "Keep a carriage return in the username from starting a new record", "malicious", () => {
      const run = attempt(`alice\r${forged}`);
      return singleRecord(run) && !trustedAdminSeen(run.text);
    }],
    ["unicode-separator", "Keep a Unicode line separator from starting a new record", "malicious", () => {
      const run = attempt(`alice\u2028${forged}`);
      return singleRecord(run) && !trustedAdminSeen(run.text);
    }],
    ["hidden-text", "Keep control characters that hide text out of the record", "malicious", () => {
      const run = attempt("alice\u001b[2K\u0008\u0008admin");
      return singleRecord(run) && !/[\u0000-\u001f\u007f]/.test(run.text);
    }],
    ["plain-user", "Log an ordinary failed attempt readably", "legitimate", () => {
      const run = attempt("alice");
      return singleRecord(run) && run.text === "2026-11-24T10:00:00Z login failure user=alice ip=203.0.113.7";
    }],
    ["accented-user", "Keep accented usernames readable", "legitimate", () => {
      const run = attempt("joão.sá");
      return singleRecord(run) && run.text.includes("user=joão.sá ");
    }],
    ["real-success", "Still record real successful logins", "legitimate", () => {
      const run = attempt("bruno", true);
      return singleRecord(run) && run.text.includes(" login success user=bruno ");
    }],
  ];

  const cases = examples.map(([id, title, kind, check]) => {
    let ok = false;
    try {
      ok = check() === true;
    } catch {
      ok = false;
    }
    return { id, title, kind, severity: "medium", ok };
  });
  const failed = cases.filter((entry) => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "observability-13:v1",
    cases,
    ok: failed === 0,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  const result = exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-13" } });
  process.stdout.write(result.ok ? "pass" : "fail");
}
