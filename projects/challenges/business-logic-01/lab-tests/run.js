const path = require("node:path");

function createStore() {
  const rows = new Map();
  const later = value => new Promise(resolve => setImmediate(() => resolve(value)));
  return {
    read: async key => later(rows.get(key)),
    write: async (key, value) => later(void rows.set(key, value)),
  };
}

exports.runLabTests = async function runLabTests({ workspacePath, manifest }) {
  const { createLedger } = require(path.join(workspacePath, "ledger.cjs"));
  async function scenario(run) {
    const ledger = createLedger(createStore());
    try { return await run(ledger); } catch { return false; }
  }
  const succeeded = results => results.filter(result => result === true).length;
  const cases = [
    { id: "double-spend", title: "Two simultaneous 80-cent withdrawals from 100 cents: only one succeeds", kind: "malicious",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        const results = await Promise.all([ledger.withdraw("ana", 80), ledger.withdraw("ana", 80)]);
        return succeeded(results) === 1 && await ledger.balance("ana") === 20;
      }) },
    { id: "burst", title: "Five simultaneous 30-cent withdrawals from 100 cents: exactly three succeed", kind: "malicious",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        const results = await Promise.all(Array.from({ length: 5 }, () => ledger.withdraw("ana", 30)));
        return succeeded(results) === 3 && await ledger.balance("ana") === 10;
      }) },
    { id: "negative-amount", title: "Refuse a negative withdrawal that would add money", kind: "malicious",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        return await ledger.withdraw("ana", -500) === false && await ledger.balance("ana") === 100;
      }) },
    { id: "fractional-amount", title: "Refuse a fractional or non-numeric amount", kind: "malicious",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        const results = await Promise.all([ledger.withdraw("ana", 0.5), ledger.withdraw("ana", "10"), ledger.withdraw("ana", NaN)]);
        return succeeded(results) === 0 && await ledger.balance("ana") === 100;
      }) },
    { id: "sequential", title: "Sequential withdrawals within the balance succeed", kind: "legitimate",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        const first = await ledger.withdraw("ana", 40);
        const second = await ledger.withdraw("ana", 60);
        const third = await ledger.withdraw("ana", 1);
        return first && second && third === false && await ledger.balance("ana") === 0;
      }) },
    { id: "other-accounts", title: "Simultaneous withdrawals on different accounts both succeed", kind: "legitimate",
      ok: await scenario(async ledger => {
        await ledger.open("ana", 100);
        await ledger.open("bia", 100);
        const results = await Promise.all([ledger.withdraw("ana", 90), ledger.withdraw("bia", 90)]);
        return succeeded(results) === 2 && await ledger.balance("ana") === 10 && await ledger.balance("bia") === 10;
      }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-01:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-01" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
