const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { signals } = require(path.join(workspacePath, "fraudSignals.cjs"));
  const MIN = 60_000, DAY = 86_400_000;
  const now = Date.UTC(2026, 11, 9, 14, 0, 0);
  const old = { id: "a-1", createdAt: now - 400 * DAY };
  const fresh = { id: "a-1", createdAt: now - 2 * DAY };
  const base = { accountId: "a-1", ip: "198.51.100.7", amountCents: 2500, outcome: "pending", billingCountry: "BR", ipCountry: "BR", at: now };
  const past = (n, fields) => Array.from({ length: n }, (_, i) => ({ ...base, outcome: "declined", amountCents: 100, at: now - (i + 1) * MIN, ...fields }));
  const raise = (attempt, account, history) => {
    try { return new Set(signals(attempt, account, history)); } catch { return null; }
  };
  const cases = [
    { id: "card-testing-account", title: "Five declined one-euro attempts in ten minutes raise card-testing", kind: "malicious",
      ok: Boolean(raise({ ...base, amountCents: 100 }, old, past(5, {}))?.has("card-testing")) },
    { id: "card-testing-ip", title: "Declines spread over many accounts from one IP raise card-testing", kind: "malicious",
      ok: Boolean(raise({ ...base, accountId: "a-6" }, old, past(5, {}).map((item, i) => ({ ...item, accountId: `a-${i + 10}` })))?.has("card-testing")) },
    { id: "velocity", title: "A two-day-old account placing its fourth order in an hour raises velocity", kind: "malicious",
      ok: Boolean(raise(base, fresh, past(3, { outcome: "approved", amountCents: 9000 }))?.has("velocity")) },
    { id: "geo-mismatch", title: "Billing country and IP country that differ raise geo-mismatch", kind: "malicious",
      ok: Boolean(raise({ ...base, ipCountry: "RU" }, old, [])?.has("geo-mismatch")) },
    { id: "new-account-big", title: "A 600-euro order from a new account raises high-amount", kind: "malicious",
      ok: Boolean(raise({ ...base, amountCents: 60000 }, fresh, [])?.has("high-amount")) },
    { id: "normal-order", title: "An ordinary order from an old account raises nothing", kind: "legitimate",
      ok: raise(base, old, [{ ...base, outcome: "approved", at: now - 3 * DAY }])?.size === 0 },
    { id: "old-declines", title: "Declines from yesterday and one typo today raise nothing", kind: "legitimate",
      ok: raise(base, old, past(4, { at: now - DAY }).concat([{ ...base, outcome: "declined", at: now - 2 * MIN }]))?.size === 0 },
    { id: "loyal-big", title: "A 600-euro order from a long-standing account is not high-amount", kind: "legitimate",
      ok: raise({ ...base, amountCents: 60000 }, old, [])?.size === 0 },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-06:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-06" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
