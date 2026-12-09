const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createInventory } = require(path.join(workspacePath, "inventory.cjs"));
  const t = Date.UTC(2026, 11, 9, 14, 0, 0);
  function scenario(run) {
    try { return run(createInventory({ "SNEAKER-42": 1, "HOODIE-M": 3 })); } catch { return false; }
  }
  const cases = [
    { id: "last-unit-twice", title: "Two carts cannot both hold the last pair of sneakers", kind: "malicious",
      ok: scenario(inv => { const a = inv.reserve("SNEAKER-42", 1, t); const b = inv.reserve("SNEAKER-42", 1, t + 1);
        return a !== null && b === null && inv.confirm(a, t + 2) && inv.available("SNEAKER-42", t + 3) === 0; }) },
    { id: "double-confirm", title: "Confirming the same hold twice sells it once", kind: "malicious",
      ok: scenario(inv => { const h = inv.reserve("HOODIE-M", 2, t); return inv.confirm(h, t) && inv.confirm(h, t) === false && inv.available("HOODIE-M", t) === 1; }) },
    { id: "negative-qty", title: "A negative or fractional quantity cannot add stock", kind: "malicious",
      ok: scenario(inv => inv.reserve("HOODIE-M", -5, t) === null && inv.reserve("HOODIE-M", 0.5, t) === null && inv.available("HOODIE-M", t) === 3) },
    { id: "expired-confirm", title: "A hold cannot be confirmed after it expires", kind: "malicious",
      ok: scenario(inv => { const h = inv.reserve("SNEAKER-42", 1, t); return inv.confirm(h, t + 16 * 60_000) === false; }) },
    { id: "cancel-after-sale", title: "Cancelling a confirmed hold does not put the units back", kind: "malicious",
      ok: scenario(inv => { const h = inv.reserve("SNEAKER-42", 1, t); inv.confirm(h, t); inv.cancel(h); return inv.available("SNEAKER-42", t) === 0; }) },
    { id: "expiry-releases", title: "An abandoned cart gives its units back after 15 minutes", kind: "legitimate",
      ok: scenario(inv => { inv.reserve("SNEAKER-42", 1, t); return inv.available("SNEAKER-42", t + 16 * 60_000) === 1 && inv.reserve("SNEAKER-42", 1, t + 16 * 60_000) !== null; }) },
    { id: "cancel-releases", title: "Cancelling a hold gives the units back", kind: "legitimate",
      ok: scenario(inv => { const h = inv.reserve("HOODIE-M", 3, t); return inv.cancel(h) && inv.available("HOODIE-M", t) === 3; }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-08:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-08" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
