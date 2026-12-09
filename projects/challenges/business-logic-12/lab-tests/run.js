const fs = require("node:fs");
const path = require("node:path");

// The rules: positive integer cents, at most 500000 per transfer, enough balance,
// two different existing accounts. `correct` follows them; each mutant breaks one.
function makeTransfer(rules) {
  return (balances, from, to, amount) => {
    if (rules.integer && !Number.isSafeInteger(amount)) return false;
    if (rules.positive && !(amount > 0)) return false;
    if (rules.limit && amount > 500000) return false;
    if (rules.distinct && from === to) return false;
    if (rules.known && (!Object.hasOwn(balances, from) || !Object.hasOwn(balances, to))) return false;
    if (rules.balance && (balances[from] ?? 0) < amount) return false;
    return true;
  };
}
const all = { integer: true, positive: true, limit: true, distinct: true, known: true, balance: true };
const correct = makeTransfer(all);
const mutants = {
  "no-positive-check": makeTransfer({ ...all, positive: false }),
  "no-integer-check": makeTransfer({ ...all, integer: false }),
  "no-balance-check": makeTransfer({ ...all, balance: false }),
  "allows-self-transfer": makeTransfer({ ...all, distinct: false }),
  "no-recipient-check": makeTransfer({ ...all, known: false }),
  "no-limit": makeTransfer({ ...all, limit: false }),
};

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  let pack = { cases: [] };
  try { pack = JSON.parse(fs.readFileSync(path.join(workspacePath, "abuse-cases.json"), "utf8")); } catch { pack = { cases: [] }; }
  const list = Array.isArray(pack.cases) ? pack.cases : [];
  const passes = (impl, item) => (impl({ ...item.balances }, item.from, item.to, item.amountCents) ? "accepted" : "refused") === item.expect;
  // A mutant is caught when at least one case that the correct code passes fails on it.
  const valid = list.filter(item => item && typeof item === "object" && ["accepted", "refused"].includes(item.expect) && passes(correct, item));
  const catches = name => valid.some(item => !passes(mutants[name], item));
  const cases = Object.keys(mutants).map(name => ({
    id: name, title: `The pack catches an implementation with ${name.replace(/-/g, " ")}`, kind: "malicious", ok: catches(name),
  }));
  cases.push({ id: "pack-correct", title: "Every case in the pack passes on the correct implementation", kind: "legitimate",
    ok: list.length > 0 && valid.length === list.length });
  cases.push({ id: "happy-path", title: "The pack still checks that a normal transfer is accepted", kind: "legitimate",
    ok: valid.some(item => item.expect === "accepted") });
  return (() => {
    const failed = cases.filter(entry => !entry.ok).length;
    return { contractVersion: 1, executedAt: new Date().toISOString(), challengeId: manifest.id, runnerId: "business-logic-12:v1",
      ok: failed === 0, cases: cases.map(entry => ({ ...entry, severity: "low" })), summary: { total: cases.length, failed } };
  })();
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-12" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
