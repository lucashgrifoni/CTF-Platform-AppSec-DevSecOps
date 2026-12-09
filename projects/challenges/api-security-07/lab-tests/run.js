const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createPaymentHandler } = require(path.join(workspacePath, "payments.cjs"));
  const t = Date.UTC(2026, 11, 9, 14, 0, 0);
  function scenario(run) {
    const charges = [];
    try {
      const handle = createPaymentHandler((amount, card) => { charges.push({ amount, card }); return `ch_${charges.length}`; });
      return run(handle, charges);
    } catch { return false; }
  }
  const req = (key, amountCents = 4990, userId = "u-1") => ({ userId, headers: key ? { "idempotency-key": key } : {}, body: { amountCents, card: "tok_lab_visa" } });
  const K = "order-778-attempt-a1b2c3d4";
  const cases = [
    { id: "retry", title: "A retried request with the same key charges the card once", kind: "malicious",
      ok: scenario((h, charges) => { const a = h(req(K), t); const b = h(req(K), t + 2000); return charges.length === 1 && a.status === 201 && JSON.stringify(a) === JSON.stringify(b); }) },
    { id: "no-key", title: "A payment without an Idempotency-Key is refused", kind: "malicious",
      ok: scenario((h, charges) => h(req(null), t).status === 400 && charges.length === 0) },
    { id: "key-reuse", title: "Reusing a key with a different amount is refused, not charged", kind: "malicious",
      ok: scenario((h, charges) => { h(req(K, 4990), t); const r = h(req(K, 99), t + 1000); return r.status === 422 && charges.length === 1; }) },
    { id: "other-user", title: "Another user's request with the same key does not get the first user's payment", kind: "malicious",
      ok: scenario((h, charges) => { const a = h(req(K, 4990, "u-1"), t); const b = h(req(K, 4990, "u-2"), t + 1000);
        return charges.length === 2 && a.body.paymentId !== b.body.paymentId; }) },
    { id: "different-keys", title: "Two orders with different keys are both charged", kind: "legitimate",
      ok: scenario((h, charges) => h(req("order-1-key-aaaaaaaaaaaa"), t).status === 201 && h(req("order-2-key-bbbbbbbbbbbb"), t).status === 201 && charges.length === 2) },
    { id: "expiry", title: "A key older than 24 hours starts a new payment", kind: "legitimate",
      ok: scenario((h, charges) => { h(req(K), t); h(req(K), t + 25 * 3_600_000); return charges.length === 2; }) },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "api-security-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "api-security-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
