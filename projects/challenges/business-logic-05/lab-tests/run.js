const path = require("node:path");

exports.runLabTests = function runLabTests({ workspacePath, manifest }) {
  const { priceOrder } = require(path.join(workspacePath, "pricing.cjs"));
  const total = lines => {
    try { return priceOrder(lines)?.totalCents ?? null; } catch { return null; }
  };
  const cases = [
    { id: "cheap-price", title: "Charge the catalog price when the client sends 1 cent", kind: "malicious",
      ok: total([{ sku: "TSHIRT-LAB", qty: 2, unitPrice: 1 }]) === 9980 },
    { id: "negative-qty", title: "Refuse a negative quantity that lowers the total", kind: "malicious",
      ok: total([{ sku: "TSHIRT-LAB", qty: 1, unitPrice: 4990 }, { sku: "MUG-CTF", qty: -1, unitPrice: 2500 }]) === null },
    { id: "fractional-qty", title: "Refuse a fractional quantity", kind: "malicious",
      ok: total([{ sku: "MUG-CTF", qty: 0.1, unitPrice: 2500 }]) === null },
    { id: "string-qty", title: "Refuse a quantity sent as text", kind: "malicious",
      ok: total([{ sku: "MUG-CTF", qty: "3", unitPrice: 2500 }]) === null },
    { id: "huge-qty", title: "Refuse more than 20 units of one item", kind: "malicious",
      ok: total([{ sku: "STICKER-PACK", qty: 1e6, unitPrice: 900 }]) === null },
    { id: "unknown-sku", title: "Refuse an item that is not in the catalog", kind: "malicious",
      ok: total([{ sku: "GIFT-CARD-1000", qty: 1, unitPrice: 0 }]) === null },
    { id: "normal-cart", title: "Price a normal cart from the catalog", kind: "legitimate",
      ok: total([{ sku: "TSHIRT-LAB", qty: 1, unitPrice: 4990 }, { sku: "MUG-CTF", qty: 2, unitPrice: 2500 },
        { sku: "STICKER-PACK", qty: 20, unitPrice: 900 }]) === 4990 + 5000 + 18000 },
    { id: "missing-price", title: "Price a line that carries no client price at all", kind: "legitimate",
      ok: total([{ sku: "MUG-CTF", qty: 1 }]) === 2500 },
  ].map(entry => ({ ...entry, severity: "high" }));
  const failed = cases.filter(entry => !entry.ok).length;
  return {
    contractVersion: 1,
    executedAt: new Date().toISOString(),
    challengeId: manifest.id,
    runnerId: "business-logic-05:v1",
    ok: failed === 0,
    cases,
    summary: { total: cases.length, failed },
  };
};

if (require.main === module) {
  Promise.resolve(exports.runLabTests({ workspacePath: process.argv[2], manifest: { id: "business-logic-05" } }))
    .then(result => process.stdout.write(result.ok ? "pass" : "fail"));
}
