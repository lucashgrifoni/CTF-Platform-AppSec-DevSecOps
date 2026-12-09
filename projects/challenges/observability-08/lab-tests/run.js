const fs = require("node:fs");
const path = require("node:path");

// Threats from the payments API threat model and the fields an investigator needs for each.
const threats = {
  T1: { title: "Password spraying against /login", needs: ["timestamp", "sourceIp", "username", "requestId"] },
  T2: { title: "A stolen refresh token used from a new place", needs: ["timestamp", "userId", "sessionId", "sourceIp"] },
  T3: { title: "An insider issuing refunds to their own card", needs: ["timestamp", "actorId", "orderId", "amountCents"] },
  T4: { title: "Broken object-level authorization probing", needs: ["timestamp", "actorId", "resource", "action"] },
  T5: { title: "An admin weakening a security setting", needs: ["timestamp", "actorId", "setting", "oldValue", "newValue"] },
  T6: { title: "A merchant's payout bank account switched by an attacker", needs: ["timestamp", "actorId", "merchantId", "sourceIp"] },
};
const forbidden = /^(password|passwd|pin|cvv|cardnumber|pan|token|accesstoken|refreshtoken|secret|otp|authorization)$/i;

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let doc = { events: [] };
  try { doc = JSON.parse(fs.readFileSync(path.join(workspacePath, "logging-requirements.json"), "utf8")); } catch { doc = { events: [] }; }
  const events = Array.isArray(doc.events) ? doc.events.filter(e => e && typeof e.name === "string" && Array.isArray(e.fields)) : [];
  const covered = id => events.some(event => (event.threats ?? []).includes(id) && threats[id].needs.every(field => event.fields.includes(field)));
  const cases = Object.entries(threats).map(([id, threat]) => ({
    id: `covers-${id}`, title: `${id}: ${threat.title} can be investigated from the logs`, kind: "malicious", ok: covered(id),
  }));
  cases.push({ id: "no-secrets", title: "No required field is a password, token, PIN or card number", kind: "malicious",
    ok: events.length > 0 && events.every(event => event.fields.every(field => !forbidden.test(String(field).replace(/[_-]/g, "")))) });
  cases.push({ id: "request-log-kept", title: "The existing request log stays, with a request ID for correlation", kind: "legitimate",
    ok: events.some(event => event.name === "http.request" && ["method", "path", "status", "requestId"].every(field => event.fields.includes(field))) });
  const failed = cases.filter(entry => !entry.ok).length;
  return { contractVersion: 1, executedAt: new Date().toISOString(), challengeId: manifest.id, runnerId: "observability-08:v1",
    ok: failed === 0, cases: cases.map(entry => ({ ...entry, severity: "medium" })), summary: { total: cases.length, failed } };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "observability-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
