const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { requestRefund } = require(path.join(workspacePath, "refunds.cjs"));
  const day = 24 * 60 * 60 * 1000;
  const paidAt = Date.UTC(2026, 10, 20);
  const order = { id: "o-77", customerId: "c-1", paidCents: 10000, paymentMethod: "card-ending-4242", paidAt };
  const owner = { id: "c-1", role: "customer" };
  const stranger = { id: "c-9", role: "customer" };
  const agent = { id: "s-3", role: "support" };
  const refund = (refunds, request, now = paidAt + 5 * day) => {
    try { return requestRefund(order, refunds, request, now); } catch { return null; }
  };
  const cases = [
    { id: "over-total", title: "Refuse a refund larger than the amount paid", kind: "malicious",
      ok: refund([], { actor: owner, amountCents: 15000 }) === null },
    { id: "repeated", title: "Refuse partial refunds that add up to more than was paid", kind: "malicious",
      ok: refund([{ amountCents: 6000 }], { actor: owner, amountCents: 6000 }) === null },
    { id: "other-method", title: "Refuse sending the money to a different payment method", kind: "malicious",
      ok: refund([], { actor: owner, amountCents: 1000, method: "gift-card-new" }) === null },
    { id: "late", title: "Refuse a customer refund after 30 days", kind: "malicious",
      ok: refund([], { actor: owner, amountCents: 1000 }, paidAt + 45 * day) === null },
    { id: "someone-else", title: "Refuse a customer refunding another customer's order", kind: "malicious",
      ok: refund([], { actor: stranger, amountCents: 1000 }) === null },
    { id: "bad-amount", title: "Refuse fractional or text amounts", kind: "malicious",
      ok: refund([], { actor: owner, amountCents: 0.5 }) === null && refund([], { actor: owner, amountCents: "1000" }) === null },
    { id: "full-refund", title: "The owner gets a full refund to the original card", kind: "legitimate",
      ok: (() => { const r = refund([], { actor: owner, amountCents: 10000 }); return r?.amountCents === 10000 && r.method === "card-ending-4242" && r.orderId === "o-77"; })() },
    { id: "support-partial", title: "Support refunds the remaining balance after a partial refund", kind: "legitimate",
      ok: refund([{ amountCents: 6000 }], { actor: agent, amountCents: 4000 })?.approvedBy === "s-3" },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-07:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-07" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
