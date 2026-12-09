const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { createCheckout, advance } = require(path.join(workspacePath, "checkout.cjs"));
  const address = { address: "Rua das Flores 10, Lab City" };
  const paid = { authorized: true, amountCents: 4990 };
  function scenario(run) {
    try { return run(createCheckout(4990)); } catch { return false; }
  }
  const cases = [
    { id: "skip-to-confirm", title: "Refuse confirming straight from the cart", kind: "malicious",
      ok: scenario(c => advance(c, "confirm") === false && c.state !== "confirmed") },
    { id: "skip-payment", title: "Refuse confirming after shipping without a payment", kind: "malicious",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "confirm") === false && c.state !== "confirmed") },
    { id: "declined-payment", title: "Refuse a payment step whose authorization was declined", kind: "malicious",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "payment", { authorized: false, amountCents: 4990 }) === false
        && advance(c, "confirm") === false && c.state !== "confirmed") },
    { id: "short-payment", title: "Refuse a payment authorized for less than the order total", kind: "malicious",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "payment", { authorized: true, amountCents: 1 }) === false
        && c.state !== "confirmed") },
    { id: "change-after-payment", title: "Refuse changing the address after payment", kind: "malicious",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "payment", paid)
        && advance(c, "shipping", { address: "Somewhere else 99" }) === false && c.shipping === address.address) },
    { id: "unknown-step", title: "Refuse an unknown step name such as __proto__", kind: "malicious",
      ok: scenario(c => advance(c, "__proto__") === false && advance(c, "refund") === false && c.state === "cart") },
    { id: "full-flow", title: "Shipping, a full payment and confirm complete the order", kind: "legitimate",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "payment", paid) && advance(c, "confirm")
        && c.state === "confirmed" && c.payment.amountCents === 4990) },
    { id: "no-double-confirm", title: "A confirmed order is not confirmed twice", kind: "legitimate",
      ok: scenario(c => advance(c, "shipping", address) && advance(c, "payment", paid) && advance(c, "confirm")
        && advance(c, "confirm") === false && c.state === "confirmed") },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-03:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-03" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
