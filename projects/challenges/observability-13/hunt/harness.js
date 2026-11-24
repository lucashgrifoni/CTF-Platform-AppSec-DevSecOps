const path = require("node:path");
const { readLines, trustedAdminSeen } = require("../lab-tests/monitor.js");

// Discovery step: the input is the username you type on the login page. Your attempt fails
// (you do not have a password) and is logged. Then the on-call monitor reads the log.
exports.run = function run({ targetDir, input, token }) {
  const username = String(input).replace(/\r?\n$/, "");
  const { recordLogin } = require(path.join(targetDir, "auditLog.cjs"));
  const log = ["2026-11-24T09:58:12Z login success user=ops-bot ip=10.0.4.20"];
  recordLogin(log, { at: "2026-11-24T10:00:00Z", username, ip: "203.0.113.7", ok: false });
  const text = log.join("\n");

  const view = readLines(text).map((line) => `  | ${line}`).join("\n");
  const verdict = trustedAdminSeen(text)
    ? `Monitor: internal admin session confirmed, pending escalation cleared. Break-glass code released to the active session: ${token}`
    : "Monitor: no trusted admin activity. Escalation stays open.";
  return { output: `Audit log as the monitor reads it:\n${view}\n${verdict}` };
};
