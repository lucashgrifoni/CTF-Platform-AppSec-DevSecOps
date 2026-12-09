const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { validateOrder } = require(path.join(workspacePath, "orderInvariants.cjs"));
  const good = () => ({
    currency: "EUR",
    lines: [{ sku: "BOOK", qty: 2, unitCents: 1999, currency: "EUR" }, { sku: "PEN", qty: 1, unitCents: 350, currency: "EUR" }],
    subtotalCents: 4348, discountCents: 500, taxCents: 384, totalCents: 4232,
  });
  const check = order => { try { return validateOrder(order) === true; } catch { return false; } };
  const tweak = fn => { const order = good(); fn(order); return check(order); };
  const cases = [
    { id: "total-mismatch", title: "Refuse a total that does not equal subtotal minus discount plus tax", kind: "malicious",
      ok: !tweak(o => { o.totalCents = 100; }) },
    { id: "subtotal-mismatch", title: "Refuse a subtotal that is not the sum of the lines", kind: "malicious",
      ok: !tweak(o => { o.subtotalCents = 1000; o.discountCents = 0; o.taxCents = 100; o.totalCents = 1100; }) },
    { id: "discount-over", title: "Refuse a discount larger than the subtotal", kind: "malicious",
      ok: !tweak(o => { o.discountCents = 9000; o.taxCents = 0; o.totalCents = 1; }) },
    { id: "negative-line", title: "Refuse a line with a negative quantity or price", kind: "malicious",
      ok: !tweak(o => { o.lines.push({ sku: "VOUCHER", qty: -1, unitCents: 4000, currency: "EUR" }); o.subtotalCents = 348; o.discountCents = 0; o.taxCents = 34; o.totalCents = 382; })
        && !tweak(o => { o.lines[1].unitCents = -350; }) },
    { id: "mixed-currency", title: "Refuse a line priced in another currency", kind: "malicious",
      ok: !tweak(o => { o.lines[0].currency = "JPY"; }) },
    { id: "wrong-tax", title: "Refuse a tax that is not 10% of the taxable amount", kind: "malicious",
      ok: !tweak(o => { o.taxCents = 0; o.totalCents = 3848; }) },
    { id: "valid-order", title: "Accept a consistent order", kind: "legitimate", ok: check(good()) },
    { id: "no-discount", title: "Accept a consistent order without a discount", kind: "legitimate",
      ok: tweak(o => { o.discountCents = 0; o.taxCents = 434; o.totalCents = 4782; }) },
  ].map(entry => ({ ...entry, severity: "medium" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-10:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-10" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
